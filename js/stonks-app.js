// ============================================================
// MY-ARCHIVE 95 OS — STONKS95.EXE Real-Time KR/US Stock & OTC Terminal
// 10,000 pt Initial Seed · 1 pt = 1,000 KRW or $1 USD · KR Top 100 + US Top 100 + OTC
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.stonksApp = 'v2026.12.09-kr100-us100-otc';

  const STORAGE_KEY = 'myarchive95_stonks_state_v5';
  const DEFAULT_SEED_POINTS = 10000; // 신규 가입 기본 지급 10,000 pt
  const KRW_PER_PT = 1000; // 한국 주식 환산 기준: 1,000원 = 1 pt
  const USD_PER_PT = 1; // 미국 주식 환산 기준: $1 = 1 pt
  const FEE_RATE = 0.0015; // 0.15% 위탁 매매 수수료
  const DEFAULT_USD_KRW = 1430;

  // 한국 주식 상위 100개 (KRX / KOSDAQ 대표 종목 · 1,000원 = 1 pt)
  const KR_TOP_100_RAW = [
    ['005930.KS', '삼성전자', 'KRX · 반도체', 56800],
    ['000660.KS', 'SK하이닉스', 'KRX · AI메모리', 184500],
    ['373220.KS', 'LG에너지솔루션', 'KRX · 2차전지', 392000],
    ['207940.KS', '삼성바이오로직스', 'KRX · 바이오', 945000],
    ['005380.KS', '현대차', 'KRX · 모빌리티', 218000],
    ['000270.KS', '기아', 'KRX · 모빌리티', 98400],
    ['068270.KS', '셀트리온', 'KRX · 바이오', 182500],
    ['035420.KS', 'NAVER', 'KRX · 인터넷/AI', 204500],
    ['105560.KS', 'KB금융', 'KRX · 금융', 91200],
    ['055550.KS', '신한지주', 'KRX · 금융', 54300],
    ['012330.KS', '현대모비스', 'KRX · 자동차부품', 248000],
    ['032830.KS', '삼성생명', 'KRX · 보험', 102500],
    ['086790.KS', '하나금융지주', 'KRX · 금융', 62800],
    ['006400.KS', '삼성SDI', 'KRX · 2차전지', 296000],
    ['003550.KS', 'LG', 'KRX · 지주', 78400],
    ['028260.KS', '삼성물산', 'KRX · 상사/건설', 129500],
    ['015760.KS', '한국전력', 'KRX · 전력/유틸리티', 22400],
    ['035720.KS', '카카오', 'KRX · 플랫폼', 41800],
    ['066570.KS', 'LG전자', 'KRX · 가전/전장', 92600],
    ['316140.KS', '우리금융지주', 'KRX · 금융', 16450],
    ['017670.KS', 'SK텔레콤', 'KRX · 통신', 55900],
    ['033780.KS', 'KT&G', 'KRX · 소비재', 118500],
    ['009150.KS', '삼성전기', 'KRX · 전자부품', 136000],
    ['051910.KS', 'LG화학', 'KRX · 화학/소재', 274000],
    ['000810.KS', '삼성화재', 'KRX · 보험', 368000],
    ['030200.KS', 'KT', 'KRX · 통신', 44200],
    ['024110.KS', '기업은행', 'KRX · 금융', 14800],
    ['010130.KS', '고려아연', 'KRX · 비철금속', 1120000],
    ['003670.KS', '포스코퓨처엠', 'KRX · 2차전지소재', 178500],
    ['005490.KS', 'POSCO홀딩스', 'KRX · 철강/소재', 284000],
    ['034730.KS', 'SK', 'KRX · 지주', 146500],
    ['011200.KS', 'HMM', 'KRX · 해운/물류', 18900],
    ['042660.KS', '한화오션', 'KRX · 조선/방산', 36400],
    ['010950.KS', 'S-Oil', 'KRX · 정유/화학', 56200],
    ['090430.KS', '아모레퍼시픽', 'KRX · 화장품', 116500],
    ['259960.KS', '크래프톤', 'KRX · 게임', 324000],
    ['018260.KS', '삼성에스디에스', 'KRX · IT서비스', 148000],
    ['078930.KS', 'GS', 'KRX · 에너지/지주', 45600],
    ['086280.KS', '현대글로비스', 'KRX · 물류', 124500],
    ['034020.KS', '두산에너빌리티', 'KRX · 원전/에너지', 21400],
    ['047050.KS', '포스코인터내셔널', 'KRX · 상사/에너지', 43900],
    ['138040.KS', '메리츠금융지주', 'KRX · 금융', 108500],
    ['329180.KS', 'HD현대중공업', 'KRX · 조선', 256000],
    ['267260.KS', 'HD현대일렉트릭', 'KRX · 전력기기', 362000],
    ['012450.KS', '한화에어로스페이스', 'KRX · 항공우주/방산', 368000],
    ['009540.KS', 'HD한국조선해양', 'KRX · 조선', 198000],
    ['036570.KS', '엔씨소프트', 'KRX · 게임', 208000],
    ['271560.KS', '오리온', 'KRX · 식품', 104500],
    ['097950.KS', 'CJ제일제당', 'KRX · 식품', 278000],
    ['021240.KS', '코웨이', 'KRX · 생활가전', 68400],
    ['000100.KS', '유한양행', 'KRX · 제약/바이오', 124000],
    ['128940.KS', '한미약품', 'KRX · 제약/바이오', 289000],
    ['302440.KS', 'SK바이오사이언스', 'KRX · 바이오', 51200],
    ['002790.KS', '아모레G', 'KRX · 화장품지주', 24800],
    ['051900.KS', 'LG생활건강', 'KRX · 생활용품', 332000],
    ['011170.KS', '롯데케미칼', 'KRX · 화학', 84500],
    ['011070.KS', 'LG이노텍', 'KRX · 광학/부품', 176000],
    ['066910.KS', '라온시큐어', 'KRX · 보안/IT', 2450],
    ['004020.KS', '현대제철', 'KRX · 철강', 27900],
    ['001040.KS', 'CJ', 'KRX · 지주', 128000],
    ['007070.KS', 'GS리테일', 'KRX · 유통', 18600],
    ['023530.KS', '롯데쇼핑', 'KRX · 유통', 62400],
    ['139480.KS', '이마트', 'KRX · 유통', 66800],
    ['004170.KS', '신세계', 'KRX · 유통', 142000],
    ['088350.KS', '한화생명', 'KRX · 보험', 2980],
    ['032640.KS', 'LG유플러스', 'KRX · 통신', 10450],
    ['020150.KS', '일진머티리얼즈(롯데에너지머티)', 'KRX · 2차전지소재', 34800],
    ['009830.KS', '한화솔루션', 'KRX · 태양광/화학', 18900],
    ['010140.KS', '삼성중공업', 'KRX · 조선', 11400],
    ['047810.KS', '한국항공우주', 'KRX · 항공방산', 56800],
    ['079550.KS', 'LIG넥스원', 'KRX · 방산', 246000],
    ['006800.KS', '미래에셋증권', 'KRX · 증권', 8450],
    ['016360.KS', '삼성증권', 'KRX · 증권', 45200],
    ['003450.KS', '현대증권(KB증권)', 'KRX · 증권', 18400],
    ['071050.KS', '한국금융지주', 'KRX · 금융/증권', 78500],
    ['005830.KS', 'DB손해보험', 'KRX · 보험', 104000],
    ['000080.KS', '하이트진로', 'KRX · 주류/음료', 20800],
    ['241560.KS', '두산밥캣', 'KRX · 건설기계', 44900],
    ['000720.KS', '현대건설', 'KRX · 건설', 27400],
    ['006360.KS', 'GS건설', 'KRX · 건설', 18950],
    ['042700.KS', '한미반도체', 'KRX · 반도체장비', 108500],
    ['402340.KS', 'SK스퀘어', 'KRX · 투자지주', 86400],
    ['352820.KS', '하이브', 'KRX · 엔터테인먼트', 204000],
    ['041510.KS', '에스엠', 'KRX · 엔터테인먼트', 82600],
    ['122870.KQ', '와이지엔터테인먼트', 'KOSDAQ · 엔터테인먼트', 44800],
    ['035900.KQ', 'JYP Ent.', 'KOSDAQ · 엔터테인먼트', 67500],
    ['247540.KQ', '에코프로비엠', 'KOSDAQ · 2차전지', 148000],
    ['086520.KQ', '에코프로', 'KOSDAQ · 2차전지', 74500],
    ['196170.KQ', '알테오젠', 'KOSDAQ · 바이오', 338000],
    ['214150.KQ', '클래시스', 'KOSDAQ · 메디컬', 54200],
    ['058470.KQ', '리노공업', 'KOSDAQ · 반도체소켓', 218000],
    ['403870.KQ', 'HPSP', 'KOSDAQ · 반도체열처리', 31400],
    ['039030.KQ', '이오테크닉스', 'KOSDAQ · 레이저장비', 176000],
    ['293490.KQ', '카카오게임즈', 'KOSDAQ · 게임', 16800],
    ['112040.KQ', '위메이드', 'KOSDAQ · 게임', 36400],
    ['263750.KQ', '펄어비스', 'KOSDAQ · 게임', 34200],
    ['068760.KQ', '셀트리온제약', 'KOSDAQ · 제약', 68900],
    ['091990.KQ', '셀트리온헬스케어(통합)', 'KOSDAQ · 바이오', 72000],
    ['145020.KQ', '휴젤', 'KOSDAQ · 바이오/미용', 258000],
    ['328130.KQ', '루닛', 'KOSDAQ · AI의료', 64500]
  ];

  // 미국 주식 상위 100개 (NASDAQ / NYSE 대표 우량주 · $1 = 1 pt)
  const US_TOP_100_RAW = [
    ['AAPL', 'Apple (애플)', 'NASDAQ · 빅테크', 242.8],
    ['MSFT', 'Microsoft (마이크로소프트)', 'NASDAQ · 클라우드/AI', 446.5],
    ['NVDA', 'NVIDIA (엔비디아)', 'NASDAQ · AI칩', 138.5],
    ['AMZN', 'Amazon (아마존)', 'NASDAQ · 클라우드/커머스', 224.6],
    ['GOOGL', 'Alphabet A (알파벳)', 'NASDAQ · 검색/AI', 191.4],
    ['META', 'Meta Platforms (메타)', 'NASDAQ · SNS/AI', 612.8],
    ['TSLA', 'Tesla (테슬라)', 'NASDAQ · EV/로봇', 389.2],
    ['AVGO', 'Broadcom (브로드컴)', 'NASDAQ · 반도체/네트워크', 174.5],
    ['BRK.B', 'Berkshire Hathaway B', 'NYSE · 가치투자/금융', 468.2],
    ['LLY', 'Eli Lilly (일라이릴리)', 'NYSE · 제약/비만치료', 786.0],
    ['JPM', 'JPMorgan Chase (JP모건)', 'NYSE · 은행/금융', 244.5],
    ['UNH', 'UnitedHealth (유나이티드헬스)', 'NYSE · 헬스케어', 588.0],
    ['V', 'Visa (비자)', 'NYSE · 결제네트워크', 314.6],
    ['XOM', 'Exxon Mobil (엑슨모빌)', 'NYSE · 에너지', 116.4],
    ['MA', 'Mastercard (마스터카드)', 'NYSE · 결제네트워크', 528.9],
    ['COST', 'Costco (코스트코)', 'NASDAQ · 유통', 942.0],
    ['HD', 'Home Depot (홈디포)', 'NYSE · 리테일', 418.5],
    ['PG', 'Procter & Gamble (P&G)', 'NYSE · 생활소비재', 168.7],
    ['NFLX', 'Netflix (넷플릭스)', 'NASDAQ · 스트리밍', 918.0],
    ['CRM', 'Salesforce (세일즈포스)', 'NYSE · 엔터프라이즈SW', 334.2],
    ['AMD', 'AMD (어드밴스드마이크로)', 'NASDAQ · CPU/GPU', 139.8],
    ['ORCL', 'Oracle (오라클)', 'NYSE · 클라우드/DB', 184.6],
    ['BAC', 'Bank of America', 'NYSE · 은행', 46.8],
    ['KO', 'Coca-Cola (코카콜라)', 'NYSE · 음료', 63.4],
    ['MRK', 'Merck (머크)', 'NYSE · 제약', 102.5],
    ['PEP', 'PepsiCo (펩시코)', 'NASDAQ · 식음료', 161.2],
    ['TMO', 'Thermo Fisher Scientific', 'NYSE · 생명과학장비', 524.0],
    ['ABBV', 'AbbVie (애브비)', 'NYSE · 제약', 178.4],
    ['ADBE', 'Adobe (어도비)', 'NASDAQ · 크리에이티브SW', 478.0],
    ['WMT', 'Walmart (월마트)', 'NYSE · 대형유통', 92.4],
    ['CSCO', 'Cisco Systems (시스코)', 'NASDAQ · 네트워크', 58.9],
    ['ACN', 'Accenture (액센츄어)', 'NYSE · IT컨설팅', 358.0],
    ['MCD', "McDonald's (맥도날드)", 'NYSE · 외식', 294.5],
    ['INTU', 'Intuit (인튜이트)', 'NASDAQ · 핀테크/세무SW', 634.0],
    ['QCOM', 'Qualcomm (퀄컴)', 'NASDAQ · 모바일/AI칩', 162.8],
    ['TXN', 'Texas Instruments', 'NASDAQ · 아날로그반도체', 194.2],
    ['AMAT', 'Applied Materials', 'NASDAQ · 반도체장비', 176.5],
    ['ISRG', 'Intuitive Surgical', 'NASDAQ · 수술로봇', 534.0],
    ['NOW', 'ServiceNow (서비스나우)', 'NYSE · 워크플로우AI', 1048.0],
    ['GE', 'GE Aerospace', 'NYSE · 항공엔진', 178.2],
    ['CAT', 'Caterpillar (캐터필러)', 'NYSE · 중장비/인프라', 386.0],
    ['IBM', 'IBM', 'NYSE · 하이브리드클라우드/AI', 224.5],
    ['UBER', 'Uber Technologies (우버)', 'NYSE · 모빌리티/배달', 72.4],
    ['PLTR', 'Palantir (팔란티어)', 'NASDAQ · 데이터/AI플랫폼', 66.8],
    ['MU', 'Micron Technology (마이크론)', 'NASDAQ · HBM/메모리', 104.6],
    ['LRCX', 'Lam Research (램리서치)', 'NASDAQ · 반도체식각장비', 78.4],
    ['KLAC', 'KLA Corporation', 'NASDAQ · 반도체계측장비', 672.0],
    ['MRVL', 'Marvell Technology', 'NASDAQ · 데이터센터칩', 94.8],
    ['INTC', 'Intel (인텔)', 'NASDAQ · 파운드리/CPU', 24.6],
    ['ARM', 'Arm Holdings (암)', 'NASDAQ · 반도체설계IP', 148.2],
    ['PANW', 'Palo Alto Networks', 'NASDAQ · 사이버보안', 186.4],
    ['CRWD', 'CrowdStrike (크라우드스트라이크)', 'NASDAQ · 클라우드보안', 354.0],
    ['SNOW', 'Snowflake (스노우플레이크)', 'NYSE · 데이터클라우드', 164.5],
    ['DDOG', 'Datadog (데이터독)', 'NASDAQ · 옵저버빌리티', 152.8],
    ['SHOP', 'Shopify (쇼피파이)', 'NASDAQ · 이커머스인프라', 114.6],
    ['COIN', 'Coinbase Global', 'NASDAQ · 디지털자산인프라', 284.0],
    ['MSTR', 'MicroStrategy', 'NASDAQ · 비트코인재무', 392.0],
    ['HOOD', 'Robinhood Markets', 'NASDAQ · 리테일브로커리지', 37.8],
    ['SOFI', 'SoFi Technologies', 'NASDAQ · 디지털금융', 15.6],
    ['RKLB', 'Rocket Lab USA', 'NASDAQ · 우주발사체', 24.4],
    ['IONQ', 'IonQ (아이온큐)', 'NYSE · 양자컴퓨팅', 34.8],
    ['SMCI', 'Super Micro Computer', 'NASDAQ · AI서버', 42.5],
    ['DELL', 'Dell Technologies', 'NYSE · 서버/스토리지', 124.8],
    ['HPE', 'Hewlett Packard Enterprise', 'NYSE · 엔터프라이즈/AI', 21.4],
    ['HPQ', 'HP Inc. (HP)', 'NYSE · PC/프린터', 36.2],
    ['DIS', 'Walt Disney (디즈니)', 'NYSE · 미디어/테마파크', 114.2],
    ['SBUX', 'Starbucks (스타벅스)', 'NASDAQ · 카페/소비재', 99.6],
    ['NKE', 'Nike (나이키)', 'NYSE · 스포츠웨어', 78.4],
    ['TGT', 'Target (타겟)', 'NYSE · 유통', 132.5],
    ['LOW', "Lowe's (로우즈)", 'NYSE · 홈임프루브먼트', 268.0],
    ['BKNG', 'Booking Holdings', 'NASDAQ · 온라인트래블', 5120.0],
    ['ABNB', 'Airbnb (에어비앤비)', 'NASDAQ · 숙박공유', 138.4],
    ['BKNG_ALT', 'Marriott International', 'NASDAQ · 호텔/리조트', 284.0],
    ['BA', 'Boeing (보잉)', 'NYSE · 항공우주', 152.4],
    ['LMT', 'Lockheed Martin (록히드마틴)', 'NYSE · 국방/우주', 524.0],
    ['RTX', 'RTX Corporation', 'NYSE · 항공방산', 118.6],
    ['GD', 'General Dynamics', 'NYSE · 방산/조선', 296.0],
    ['NOC', 'Northrop Grumman', 'NYSE · 전략방산', 482.0],
    ['HON', 'Honeywell International', 'NASDAQ · 산업자동화', 228.5],
    ['MMM', '3M Company', 'NYSE · 산업소재', 132.8],
    ['EMR', 'Emerson Electric', 'NYSE · 산업제어', 124.4],
    ['UPS', 'United Parcel Service', 'NYSE · 물류', 131.2],
    ['FDX', 'FedEx Corporation', 'NYSE · 물류/운송', 286.0],
    ['DAL', 'Delta Air Lines', 'NYSE · 항공', 62.4],
    ['UAL', 'United Airlines', 'NASDAQ · 항공', 94.2],
    ['GS', 'Goldman Sachs (골드만삭스)', 'NYSE · 투자은행', 578.0],
    ['MS', 'Morgan Stanley (모건스탠리)', 'NYSE · 투자은행/WM', 128.4],
    ['BLK', 'BlackRock (블랙록)', 'NYSE · 자산운용', 1024.0],
    ['SCHW', 'Charles Schwab', 'NYSE · 증권/자산관리', 78.6],
    ['AXP', 'American Express', 'NYSE · 카드/결제', 298.0],
    ['C', 'Citigroup (시티그룹)', 'NYSE · 글로벌은행', 69.4],
    ['WFC', 'Wells Fargo (웰스파고)', 'NYSE · 은행', 72.8],
    ['PFE', 'Pfizer (화이자)', 'NYSE · 제약', 25.8],
    ['JNJ', 'Johnson & Johnson', 'NYSE · 헬스케어/제약', 154.2],
    ['MDT', 'Medtronic (메드트로닉)', 'NYSE · 의료기기', 86.4],
    ['CVS', 'CVS Health', 'NYSE · 헬스케어/약국', 45.6],
    ['AMGN', 'Amgen (암젠)', 'NASDAQ · 바이오제약', 282.0],
    ['GILD', 'Gilead Sciences', 'NASDAQ · 바이오', 92.8],
    ['REGN', 'Regeneron Pharmaceuticals', 'NASDAQ · 바이오', 764.0],
    ['VRTX', 'Vertex Pharmaceuticals', 'NASDAQ · 바이오제약', 448.0]
  ];

  // 티커 중복 방지 및 100개 단위 정규화
  function normalizeTickerSymbol(rawTicker) {
    const clean = String(rawTicker || '').trim().toUpperCase();
    if (clean === 'BKNG_ALT') return 'MAR';
    return clean;
  }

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

  function buildInitialStockList(fxMode = 'DIRECT', usdKrwRate = DEFAULT_USD_KRW) {
    const list = [];
    const seen = new Set();

    KR_TOP_100_RAW.slice(0, 100).forEach(([rawSym, name, sector, rawPrice], idx) => {
      const ticker = normalizeTickerSymbol(rawSym);
      if (!ticker || seen.has(ticker)) return;
      seen.add(ticker);
      const prevRaw = Math.max(100, Math.round(rawPrice * (idx % 3 === 0 ? 0.988 : 1.008)));
      const historyRaw = [
        Math.round(prevRaw * 0.992),
        Math.round(prevRaw * 0.997),
        prevRaw,
        Math.round((prevRaw + rawPrice) / 2),
        rawPrice
      ];
      list.push({
        ticker,
        name: ticker === 'MAR' ? 'Marriott International' : name,
        sector: ticker === 'MAR' ? 'NASDAQ · 호텔/리조트' : sector,
        market: ticker === 'MAR' ? 'US' : 'KR',
        rank: idx + 1,
        currency: ticker === 'MAR' ? 'USD' : 'KRW',
        rawPrice,
        prevRawPrice: prevRaw,
        price: convertRawToPt(rawPrice, ticker === 'MAR' ? 'USD' : 'KRW', fxMode, usdKrwRate),
        prevPrice: convertRawToPt(prevRaw, ticker === 'MAR' ? 'USD' : 'KRW', fxMode, usdKrwRate),
        rawHistory: historyRaw,
        history: historyRaw.map(v =>
          convertRawToPt(v, ticker === 'MAR' ? 'USD' : 'KRW', fxMode, usdKrwRate)
        ),
        isLiveSynced: false
      });
    });

    US_TOP_100_RAW.slice(0, 100).forEach(([rawSym, name, sector, rawPrice], idx) => {
      const ticker = normalizeTickerSymbol(rawSym);
      if (!ticker || seen.has(ticker)) return;
      seen.add(ticker);
      const prevRaw = roundPt2(rawPrice * (idx % 4 === 0 ? 1.011 : 0.991));
      const historyRaw = [
        roundPt2(prevRaw * 0.993),
        roundPt2(prevRaw * 0.998),
        prevRaw,
        roundPt2((prevRaw + rawPrice) / 2),
        rawPrice
      ];
      list.push({
        ticker,
        name,
        sector,
        market: 'US',
        rank: idx + 1,
        currency: 'USD',
        rawPrice,
        prevRawPrice: prevRaw,
        price: convertRawToPt(rawPrice, 'USD', fxMode, usdKrwRate),
        prevPrice: convertRawToPt(prevRaw, 'USD', fxMode, usdKrwRate),
        rawHistory: historyRaw,
        history: historyRaw.map(v => convertRawToPt(v, 'USD', fxMode, usdKrwRate)),
        isLiveSynced: false
      });
    });

    return list;
  }

  // ------------------------------------------------------------
  // 정규장 시간 판별 (정규장 외 시간대는 장외 OTC 거래 대상)
  // ------------------------------------------------------------
  function getMarketSessionInfo(nowDate = new Date()) {
    // 한국 정규장: 평일 09:00 ~ 15:30 KST (UTC+9)
    const kst = new Date(nowDate.getTime() + (9 * 60 + nowDate.getTimezoneOffset()) * 60000);
    const krDay = kst.getDay();
    const krMinutes = kst.getHours() * 60 + kst.getMinutes();
    const isKrRegular = krDay >= 1 && krDay <= 5 && krMinutes >= 9 * 60 && krMinutes <= 15 * 60 + 30;

    // 미국 정규장: 평일 09:30 ~ 16:00 ET (UTC-5 기준, 3~11월 서머타임은 UTC-4 근사 반영)
    const month = nowDate.getMonth() + 1;
    const etOffsetHours = month >= 3 && month <= 11 ? -4 : -5;
    const et = new Date(nowDate.getTime() + (etOffsetHours * 60 + nowDate.getTimezoneOffset()) * 60000);
    const usDay = et.getDay();
    const usMinutes = et.getHours() * 60 + et.getMinutes();
    const isUsRegular = usDay >= 1 && usDay <= 5 && usMinutes >= 9 * 60 + 30 && usMinutes <= 16 * 60;

    const isOffHoursNow = !isKrRegular && !isUsRegular;
    return {
      isKrRegular,
      isUsRegular,
      isOffHoursNow,
      sessionLabel: isKrRegular || isUsRegular
        ? `${isKrRegular ? 'KR정규장' : ''}${isKrRegular && isUsRegular ? ' · ' : ''}${isUsRegular ? 'US정규장' : ''}`
        : '장외시간(OTC 활성)'
    };
  }

  function isStockOffHoursEligible(stock, nowDate = new Date()) {
    const session = getMarketSessionInfo(nowDate);
    if (!stock) return session.isOffHoursNow;
    if (stock.market === 'KR') return !session.isKrRegular;
    if (stock.market === 'US') return !session.isUsRegular;
    return session.isOffHoursNow;
  }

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
      activeTab: 'market', // market | portfolio | orders | otc | rank
      marketFilter: 'ALL', // ALL | KR | US | OTC
      fxMode: 'DIRECT', // DIRECT (1,000원 = $1 = 1pt) | FX_KRW (실시간환율 원화환산 후 1,000원 = 1pt)
      selectedTicker: '005930.KS',
      usdKrwRate: DEFAULT_USD_KRW,
      lastLiveSyncAt: '',
      stocks: buildInitialStockList('DIRECT', DEFAULT_USD_KRW),
      otcListings: [], // 커뮤니티 참가자 간 장외(OTC) 호가 목록
      users
    };
  }

  let state = loadState();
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

      // 기존 가상 종목 제거 및 KR/US 상위 100개 종목 보완
      const filtered = parsed.stocks.filter(
        s => s && s.market !== 'VIRTUAL' && (s.market === 'KR' || s.market === 'US' || s.market === 'REAL')
      );
      const basePool = buildInitialStockList(
        parsed.fxMode === 'FX_KRW' ? 'FX_KRW' : 'DIRECT',
        Number(parsed.usdKrwRate) || DEFAULT_USD_KRW
      );
      const existingMap = new Map();
      filtered.forEach(st => {
        const sym = normalizeTickerSymbol(st.ticker);
        const normalizedMarket =
          st.market === 'KR' || st.market === 'US'
            ? st.market
            : sym.endsWith('.KS') || sym.endsWith('.KQ')
            ? 'KR'
            : 'US';
        existingMap.set(sym, {
          ...st,
          ticker: sym,
          market: normalizedMarket,
          currency: normalizedMarket === 'KR' ? 'KRW' : 'USD'
        });
      });

      const mergedStocks = basePool.map(baseItem => existingMap.get(baseItem.ticker) || baseItem);
      existingMap.forEach((val, key) => {
        if (!mergedStocks.some(x => x.ticker === key)) {
          mergedStocks.unshift(val);
        }
      });

      parsed.stocks = mergedStocks;
      parsed.otcListings = Array.isArray(parsed.otcListings) ? parsed.otcListings : [];

      if (!parsed.currentUser || !parsed.users[parsed.currentUser]) {
        parsed.currentUser = Object.keys(parsed.users)[0] || '문태양';
      }
      parsed.usdKrwRate = Number(parsed.usdKrwRate) || DEFAULT_USD_KRW;
      parsed.marketFilter = ['ALL', 'KR', 'US', 'OTC'].includes(parsed.marketFilter)
        ? parsed.marketFilter
        : 'ALL';
      parsed.fxMode = parsed.fxMode === 'FX_KRW' ? 'FX_KRW' : 'DIRECT';

      if (!parsed.stocks.some(s => s.ticker === parsed.selectedTicker)) {
        parsed.selectedTicker = parsed.stocks[0]?.ticker || '005930.KS';
      }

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
    const norm = normalizeTickerSymbol(ticker);
    return state.stocks.find(s => s.ticker === norm) || state.stocks[0];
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
        const timer = setTimeout(() => ctrl.abort(), 5500);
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

      const targets = state.stocks.slice(0, 60);
      let updatedCount = 0;
      const chunkSize = 10;

      for (let i = 0; i < targets.length; i += chunkSize) {
        const chunk = targets.slice(i, i + chunkSize);
        await Promise.all(
          chunk.map(async st => {
            const result = await fetchYahooChartJson(st.ticker);
            if (!result) return;
            const meta = result.meta;
            const currency = st.market === 'KR' ? 'KRW' : 'USD';
            const rawNow = Number(meta.regularMarketPrice);
            const rawPrev = Number(meta.chartPreviousClose || meta.previousClose || rawNow);
            if (!Number.isFinite(rawNow) || rawNow <= 0) return;

            const closes = (result.indicators?.quote?.[0]?.close || []).filter(
              v => typeof v === 'number' && Number.isFinite(v)
            );

            st.currency = currency;
            st.rawPrice = rawNow;
            st.prevRawPrice = rawPrev;
            st.prevPrice = convertRawToPt(rawPrev, currency, state.fxMode, state.usdKrwRate);
            st.price = convertRawToPt(rawNow, currency, state.fxMode, state.usdKrwRate);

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
      }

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
        message: '실시간 시세 서버 응답 지연 — 기존 기준가 유지'
      };
    } catch {
      isLiveSyncing = false;
      renderStonksApp();
      return { ok: false, message: '실시간 시세 동기화 중 네트워크 오류가 발생했습니다.' };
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
    const isKr = finalSymbol.endsWith('.KS') || finalSymbol.endsWith('.KQ');
    const currency = isKr ? 'KRW' : 'USD';
    const rawNow = Number(meta.regularMarketPrice);
    const rawPrev = Number(meta.chartPreviousClose || meta.previousClose || rawNow);
    const closes = (result.indicators?.quote?.[0]?.close || []).filter(
      v => typeof v === 'number' && Number.isFinite(v)
    );
    const sampled = closes.length >= 2 ? closes.slice(-14) : [rawPrev, rawNow];

    const newStock = {
      ticker: finalSymbol,
      name: String(meta.shortName || meta.symbol || finalSymbol).slice(0, 24),
      sector: `${isKr ? 'KRX/KOSDAQ' : 'US'} · 실시간편입`,
      market: isKr ? 'KR' : 'US',
      rank: 999,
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
  // 정규장 매수 / 매도 주문 체결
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
      channel: 'MARKET',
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

    const pnlSuffix = type === 'SELL' ? ` · 실현손익: ${formatSignedPt(realizedDelta)}` : '';
    return {
      ok: true,
      message: `[체결] ${type === 'BUY' ? '매수' : '매도'}: ${stock.name} ${shares}주 @ ${formatPt(price, true)}${pnlSuffix} (잔액: ${formatPt(user.cash)})`,
      order
    };
  }

  // ------------------------------------------------------------
  // 커뮤니티 참가자 간 장외(OTC) 호가 등록 및 체결 (정규장 외 종목)
  // ------------------------------------------------------------
  function createOtcListing(side, ticker, rawShares, rawPricePt) {
    const sess = getActiveSessionUserObj();
    if (isGuestPublicSession(sess)) {
      return { ok: false, message: '공용 단말기 상태에서는 장외(OTC) 호가를 등록할 수 없습니다.' };
    }

    const user = getCurrentUser();
    const stock = getStock(ticker);
    const normSide = String(side || 'SELL').toUpperCase() === 'BUY' ? 'BUY' : 'SELL';
    const shares = Number.isFinite(Number(rawShares)) ? Math.round(Number(rawShares) * 100) / 100 : 0;
    const unitPrice = roundPt2(Number(rawPricePt));

    if (!stock) return { ok: false, message: '대상 종목을 찾을 수 없습니다.' };
    if (!isStockOffHoursEligible(stock)) {
      return {
        ok: false,
        message: `[${stock.ticker}] 현재 해당 시장 정규장 시간입니다. 정규장 외 시간대 종목만 장외(OTC) 호가로 등록할 수 있습니다.`
      };
    }
    if (shares < 0.01) return { ok: false, message: '장외 거래 수량은 최소 0.01주 이상이어야 합니다.' };
    if (!(unitPrice > 0)) return { ok: false, message: '장외 희망 단가(pt)를 0보다 크게 입력하십시오.' };

    if (normSide === 'SELL') {
      const pos = user.holdings[stock.ticker];
      if (!pos || pos.shares + 1e-6 < shares) {
        return {
          ok: false,
          message: `장외 매도 호가 등록을 위한 보유 수량이 부족합니다. (보유: ${pos?.shares || 0}주)`
        };
      }
      // 매도 호가 등록 시 보유 수량 선점
      const remain = Math.round((pos.shares - shares) * 100) / 100;
      if (remain >= 0.01) {
        user.holdings[stock.ticker] = { shares: remain, avgPrice: pos.avgPrice };
      } else {
        delete user.holdings[stock.ticker];
      }
    } else {
      const needCash = roundPt2(shares * unitPrice);
      if (user.cash + 1e-6 < needCash) {
        return {
          ok: false,
          message: `장외 매수 호가 담보 포인트가 부족합니다. (필요: ${formatPt(needCash, true)}, 보유: ${formatPt(user.cash, true)})`
        };
      }
      user.cash = Math.max(0, roundPt2(user.cash - needCash));
      syncSessionCashBalance(user.name, user.cash, -needCash, `OTC 매수 호가 담보(${stock.ticker})`);
    }

    const listing = {
      id: `OTC-${Date.now().toString(36).toUpperCase()}`,
      ts: new Date().toISOString(),
      maker: user.name,
      side: normSide, // SELL: 보유주식 장외매도 / BUY: 포인트 장외매수
      ticker: stock.ticker,
      stockName: stock.name,
      market: stock.market,
      shares,
      price: unitPrice,
      costBasis: normSide === 'SELL' ? roundPt2((user.holdings[stock.ticker]?.avgPrice || stock.price)) : 0
    };

    state.otcListings = [listing, ...(state.otcListings || [])].slice(0, 100);
    saveState();
    beep('open');
    renderStonksApp();
    emitStonksEvent('otc_listing', { listing });

    return {
      ok: true,
      message: `[OTC 호가 등록] ${user.name} · ${normSide === 'SELL' ? '매도' : '매수'} ${stock.ticker} ${shares}주 @ ${formatPt(unitPrice, true)}`
    };
  }

  function acceptOtcListing(listingId) {
    const sess = getActiveSessionUserObj();
    if (isGuestPublicSession(sess)) {
      return { ok: false, message: '공용 단말기 상태에서는 장외 호가를 체결할 수 없습니다.' };
    }

    const taker = getCurrentUser();
    const idx = (state.otcListings || []).findIndex(x => x.id === listingId);
    if (idx < 0) return { ok: false, message: '해당 장외 호가가 이미 체결되었거나 존재하지 않습니다.' };

    const item = state.otcListings[idx];
    if (item.maker === taker.name) {
      return { ok: false, message: '본인이 등록한 장외 호가는 직접 체결할 수 없습니다.' };
    }

    const stock = getStock(item.ticker);
    if (!stock || !isStockOffHoursEligible(stock)) {
      return { ok: false, message: '현재 정규장 시간으로 전환되어 장외 체결이 제한됩니다.' };
    }

    if (!state.users[item.maker]) {
      state.users[item.maker] = createDefaultUser(item.maker, DEFAULT_SEED_POINTS);
    }
    const maker = state.users[item.maker];
    const gross = roundPt2(item.shares * item.price);
    const fee = roundPt2(gross * FEE_RATE);

    if (item.side === 'SELL') {
      // Maker가 주식을 내놓음 -> Taker가 포인트 지급 후 주식 수령
      const totalPay = roundPt2(gross + fee);
      if (taker.cash + 1e-6 < totalPay) {
        return {
          ok: false,
          message: `장외 매수 체결에 필요한 포인트가 부족합니다. (필요: ${formatPt(totalPay, true)}, 보유: ${formatPt(taker.cash, true)})`
        };
      }

      taker.cash = Math.max(0, roundPt2(taker.cash - totalPay));
      const tPos = taker.holdings[item.ticker] || { shares: 0, avgPrice: 0 };
      const tNextShares = Math.round((tPos.shares + item.shares) * 100) / 100;
      taker.holdings[item.ticker] = {
        shares: tNextShares,
        avgPrice: tNextShares > 0 ? roundPt2((tPos.shares * tPos.avgPrice + gross) / tNextShares) : item.price
      };

      const makerNet = Math.max(0, roundPt2(gross - fee));
      maker.cash = roundPt2(maker.cash + makerNet);
      const makerRealized = roundPt2((item.price - (item.costBasis || item.price)) * item.shares - fee);
      maker.realizedPnl = roundPt2((Number(maker.realizedPnl) || 0) + makerRealized);

      taker.orders = [
        {
          id: `ORD-${Date.now().toString(36).toUpperCase()}`,
          ts: new Date().toISOString(),
          type: 'BUY',
          channel: 'OTC',
          counterparty: maker.name,
          ticker: item.ticker,
          stockName: item.stockName,
          shares: item.shares,
          price: item.price,
          fee,
          total: gross,
          realizedDelta: 0
        },
        ...(taker.orders || [])
      ].slice(0, 200);

      maker.orders = [
        {
          id: `ORD-${(Date.now() + 1).toString(36).toUpperCase()}`,
          ts: new Date().toISOString(),
          type: 'SELL',
          channel: 'OTC',
          counterparty: taker.name,
          ticker: item.ticker,
          stockName: item.stockName,
          shares: item.shares,
          price: item.price,
          fee,
          total: gross,
          realizedDelta: makerRealized
        },
        ...(maker.orders || [])
      ].slice(0, 200);

      syncSessionCashBalance(taker.name, taker.cash, -totalPay, `OTC 매수 체결(${item.ticker})`);
      syncSessionCashBalance(maker.name, maker.cash, makerNet, `OTC 매도 정산(${item.ticker})`);
    } else {
      // Maker가 포인트를 담보로 매수 호가를 걸어둠 -> Taker가 보유 주식을 인도하고 포인트 수령
      const tPos = taker.holdings[item.ticker];
      if (!tPos || tPos.shares + 1e-6 < item.shares) {
        return {
          ok: false,
          message: `장외 매도 체결을 위한 보유 주식이 부족합니다. (보유: ${tPos?.shares || 0}주, 필요: ${item.shares}주)`
        };
      }

      const remain = Math.round((tPos.shares - item.shares) * 100) / 100;
      if (remain >= 0.01) {
        taker.holdings[item.ticker] = { shares: remain, avgPrice: tPos.avgPrice };
      } else {
        delete taker.holdings[item.ticker];
      }

      const takerNet = Math.max(0, roundPt2(gross - fee));
      taker.cash = roundPt2(taker.cash + takerNet);
      const takerRealized = roundPt2((item.price - tPos.avgPrice) * item.shares - fee);
      taker.realizedPnl = roundPt2((Number(taker.realizedPnl) || 0) + takerRealized);

      const mPos = maker.holdings[item.ticker] || { shares: 0, avgPrice: 0 };
      const mNextShares = Math.round((mPos.shares + item.shares) * 100) / 100;
      maker.holdings[item.ticker] = {
        shares: mNextShares,
        avgPrice: mNextShares > 0 ? roundPt2((mPos.shares * mPos.avgPrice + gross) / mNextShares) : item.price
      };

      taker.orders = [
        {
          id: `ORD-${Date.now().toString(36).toUpperCase()}`,
          ts: new Date().toISOString(),
          type: 'SELL',
          channel: 'OTC',
          counterparty: maker.name,
          ticker: item.ticker,
          stockName: item.stockName,
          shares: item.shares,
          price: item.price,
          fee,
          total: gross,
          realizedDelta: takerRealized
        },
        ...(taker.orders || [])
      ].slice(0, 200);

      maker.orders = [
        {
          id: `ORD-${(Date.now() + 1).toString(36).toUpperCase()}`,
          ts: new Date().toISOString(),
          type: 'BUY',
          channel: 'OTC',
          counterparty: taker.name,
          ticker: item.ticker,
          stockName: item.stockName,
          shares: item.shares,
          price: item.price,
          fee,
          total: gross,
          realizedDelta: 0
        },
        ...(maker.orders || [])
      ].slice(0, 200);

      syncSessionCashBalance(taker.name, taker.cash, takerNet, `OTC 매도 정산(${item.ticker})`);
    }

    state.otcListings.splice(idx, 1);
    saveState();
    beep('open');
    renderStonksApp();
    emitStonksEvent('otc_trade', { listing: item, taker: taker.name });

    return {
      ok: true,
      message: `[OTC 체결 완료] ${item.ticker} ${item.shares}주 @ ${formatPt(item.price, true)} (${maker.name} ↔ ${taker.name})`
    };
  }

  function cancelOtcListing(listingId) {
    const sess = getActiveSessionUserObj();
    if (isGuestPublicSession(sess)) {
      return { ok: false, message: '공용 단말기 상태에서는 호가를 취소할 수 없습니다.' };
    }
    const user = getCurrentUser();
    const idx = (state.otcListings || []).findIndex(x => x.id === listingId);
    if (idx < 0) return { ok: false, message: '취소할 장외 호가를 찾을 수 없습니다.' };

    const item = state.otcListings[idx];
    if (item.maker !== user.name) {
      return { ok: false, message: '본인이 등록한 호가만 취소할 수 있습니다.' };
    }

    if (item.side === 'SELL') {
      const curPos = user.holdings[item.ticker] || { shares: 0, avgPrice: item.costBasis || item.price };
      const nextShares = Math.round((curPos.shares + item.shares) * 100) / 100;
      user.holdings[item.ticker] = {
        shares: nextShares,
        avgPrice: curPos.avgPrice || item.costBasis || item.price
      };
    } else {
      const refund = roundPt2(item.shares * item.price);
      user.cash = roundPt2(user.cash + refund);
      syncSessionCashBalance(user.name, user.cash, refund, `OTC 매수 호가 취소 환불(${item.ticker})`);
    }

    state.otcListings.splice(idx, 1);
    saveState();
    beep('click');
    renderStonksApp();
    return { ok: true, message: `[OTC 취소] ${item.ticker} 호가 철회 및 담보 환원 완료` };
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
          시장구분: st?.market === 'KR' ? '한국상위100' : '미국상위100',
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
      거래채널: o.channel === 'OTC' ? '장외(OTC)' : '정규장',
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
        시장구분: st.market === 'KR' ? 'KR_TOP100' : 'US_TOP100',
        통화: st.currency,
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
        overflow: auto;
        max-height: 430px;
      }
      .st95-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.74rem;
      }
      .st95-table th,
      .st95-table td {
        border: 1px solid #808080;
        padding: 4px 6px;
        text-align: left;
        white-space: nowrap;
      }
      .st95-table th {
        background: #dfdfdf;
        font-weight: 900;
        position: sticky;
        top: 0;
        z-index: 1;
      }
      .st95-table tr.selected-row {
        background: #fff7c2;
      }
      .st95-badge-kr {
        display: inline-block;
        padding: 1px 5px;
        background: #000080;
        color: #ffd83b;
        font-family: 'Consolas', monospace;
        font-size: 0.65rem;
        font-weight: 900;
      }
      .st95-badge-us {
        display: inline-block;
        padding: 1px 5px;
        background: #14532d;
        color: #dcfce7;
        font-family: 'Consolas', monospace;
        font-size: 0.65rem;
        font-weight: 900;
      }
      .st95-badge-otc {
        display: inline-block;
        padding: 1px 5px;
        background: #7c2d12;
        color: #ffedd5;
        font-family: 'Consolas', monospace;
        font-size: 0.65rem;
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
        font-size: 0.76rem;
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
    }, 20000);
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
    const sessionInfo = getMarketSessionInfo();
    const pnlCls = metrics.profitRate >= 0 ? 'st95-pos' : 'st95-neg';
    const fxLabel =
      state.fxMode === 'FX_KRW'
        ? `실시간환율 원화환산 후 1,000원 = 1pt (1$=${state.usdKrwRate.toLocaleString()}원)`
        : '한국 1,000원 = 1 pt · 미국 $1 = 1 pt';

    container.innerHTML = `
      <div class="st95-root">
        <div class="st95-topbar">
          <div class="st95-user-badge">
            STONKS95.EXE · 접속자: ${safeEsc(user.name)} · 장상태: ${safeEsc(sessionInfo.sessionLabel)} · ${fxLabel}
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
          [실전 모의투자 & 커뮤니티 OTC] 한국(KRX/KOSDAQ) 상위 100종목(1,000원 = 1 pt)과 미국(NASDAQ/NYSE) 상위 100종목($1 = 1 pt)을 수록했습니다. 정규장 시간 외 종목은 [장외(OTC) 거래] 탭에서 커뮤니티 참가자 간 호가를 등록·체결할 수 있습니다.
        </div>

        ${
          isGuest
            ? `<div class="st95-guest-banner">[GUEST] 현재 '공용' 단말기 비로그인 모드입니다. 시세 및 랭킹 열람만 가능하며, 개인 계정으로 접속하면 초기 10,000 pt로 거래 및 장외 호가 등록이 가능합니다.</div>`
            : ''
        }

        <div class="st95-live-bar">
          <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="st95-btn live" id="st95-sync-real" ${isLiveSyncing ? 'disabled' : ''}>
              ${isLiveSyncing ? '실시간 시세 수신 중...' : '지금 시세 갱신'}
            </button>
            <button type="button" class="st95-btn ${liveAutoSyncTimer ? 'active' : ''}" id="st95-live-auto">
              실시간 자동수신: ${liveAutoSyncTimer ? 'ON (20초)' : 'OFF'}
            </button>
            <input id="st95-custom-ticker" class="st95-input" style="width:155px;" placeholder="티커 추가 (005930, AMD)" />
            <button type="button" class="st95-btn" id="st95-add-ticker">+ 종목 편입</button>
          </div>
          <div style="font-family:'Consolas',monospace;font-size:0.72rem;font-weight:800;">
            등록 종목: ${state.stocks.length}개 · OTC 호가: ${(state.otcListings || []).length}건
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
            <div class="st95-stat-label">총 수익 / 수익률</div>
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
          <button type="button" class="st95-btn ${state.activeTab === 'otc' ? 'active' : ''}" data-st-tab="otc">장외(OTC) 거래 (${(state.otcListings || []).length})</button>
          <button type="button" class="st95-btn ${state.activeTab === 'portfolio' ? 'active' : ''}" data-st-tab="portfolio">보유 포트폴리오</button>
          <button type="button" class="st95-btn ${state.activeTab === 'orders' ? 'active' : ''}" data-st-tab="orders">체결원장 (${(user.orders || []).length})</button>
          <button type="button" class="st95-btn ${state.activeTab === 'rank' ? 'active' : ''}" data-st-tab="rank">통합 포인트 랭킹</button>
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
    if (state.activeTab === 'otc') {
      const offHoursStocks = state.stocks.filter(st => isStockOffHoursEligible(st));
      const defaultOtcStock =
        offHoursStocks.find(s => s.ticker === selected?.ticker) || offHoursStocks[0] || selected;
      const listings = state.otcListings || [];

      return `
        <div style="background:#fff7ed;border:1px solid #c2410c;padding:7px 8px;margin-bottom:8px;font-size:0.74rem;line-height:1.45;">
          <strong>[커뮤니티 장외(OTC) 거래 규칙]</strong> 현재 해당 시장이 <strong>정규장 시간 외</strong>인 종목에 한해 참가자 간 1:1 포인트 직거래 호가를 올리고 체결할 수 있습니다. 매도 호가 등록 시 보유 수량이 에스크로로 지정되며, 매수 호가 등록 시 희망 단가×수량 포인트가 담보로 예치됩니다.
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;padding:7px;background:#f8fafc;border:1px solid #cbd5e1;">
          <label style="font-weight:800;">
            구분:
            <select id="st95-otc-side" class="st95-input" ${isGuest ? 'disabled' : ''}>
              <option value="SELL">장외 매도(ASK · 보유주식 인도)</option>
              <option value="BUY">장외 매수(BID · 포인트 지급)</option>
            </select>
          </label>
          <label style="font-weight:800;">
            장외 대상 종목:
            <select id="st95-otc-ticker" class="st95-input" style="max-width:220px;" ${
              isGuest || !offHoursStocks.length ? 'disabled' : ''
            }>
              ${
                offHoursStocks.length
                  ? offHoursStocks
                      .map(
                        st =>
                          `<option value="${safeEsc(st.ticker)}" ${
                            st.ticker === defaultOtcStock?.ticker ? 'selected' : ''
                          }>[${st.market}] ${safeEsc(st.ticker)} · ${safeEsc(st.name)} (${formatPt(
                            st.price,
                            true
                          )})</option>`
                      )
                      .join('')
                  : `<option value="">현재 정규장 외 종목 없음</option>`
              }
            </select>
          </label>
          <label style="font-weight:800;">
            수량:
            <input type="number" id="st95-otc-qty" class="st95-input" style="width:72px;" min="0.01" step="any" value="1" ${
              isGuest ? 'disabled' : ''
            } />
          </label>
          <label style="font-weight:800;">
            단가(pt):
            <input type="number" id="st95-otc-price" class="st95-input" style="width:88px;" min="0.01" step="any" value="${
              defaultOtcStock ? defaultOtcStock.price : 10
            }" ${isGuest ? 'disabled' : ''} />
          </label>
          <button type="button" class="st95-btn buy" id="st95-otc-post-btn" ${
            isGuest || !offHoursStocks.length ? 'disabled' : ''
          }>장외 호가 등록</button>
        </div>

        <table class="st95-table">
          <thead>
            <tr>
              <th>호가ID</th>
              <th>구분</th>
              <th>등록자</th>
              <th>종목</th>
              <th>수량</th>
              <th>장외단가</th>
              <th>총액</th>
              <th>체결/취소</th>
            </tr>
          </thead>
          <tbody>
            ${
              listings.length
                ? listings
                    .map(item => {
                      const totalAmt = roundPt2(item.shares * item.price);
                      const isMine = item.maker === user.name;
                      const eligible = isStockOffHoursEligible(getStock(item.ticker));
                      return `
                        <tr>
                          <td>${safeEsc(item.id)}</td>
                          <td class="${item.side === 'SELL' ? 'st95-neg' : 'st95-pos'}"><strong>${
                        item.side === 'SELL' ? 'OTC 매도' : 'OTC 매수'
                      }</strong></td>
                          <td>${safeEsc(item.maker)}</td>
                          <td><strong>${safeEsc(item.ticker)}</strong> ${safeEsc(item.stockName || '')}</td>
                          <td>${item.shares}주</td>
                          <td><strong>${formatPt(item.price, true)}</strong></td>
                          <td>${formatPt(totalAmt, true)}</td>
                          <td>
                            ${
                              isMine
                                ? `<button type="button" class="st95-btn" style="min-height:24px;padding:2px 6px;font-size:0.7rem;" data-st-otc-cancel="${safeEsc(
                                    item.id
                                  )}">호가취소</button>`
                                : `<button type="button" class="st95-btn ${
                                    item.side === 'SELL' ? 'buy' : 'sell'
                                  }" style="min-height:24px;padding:2px 6px;font-size:0.7rem;" data-st-otc-accept="${safeEsc(
                                    item.id
                                  )}" ${isGuest || !eligible ? 'disabled' : ''}>체결하기</button>`
                            }
                          </td>
                        </tr>
                      `;
                    })
                    .join('')
                : `<tr><td colspan="8" style="text-align:center;color:#555;padding:12px;">현재 등록된 커뮤니티 장외(OTC) 호가가 없습니다. 위 양식에서 장외 호가를 등록해 보십시오.</td></tr>`
            }
          </tbody>
        </table>
      `;
    }

    if (state.activeTab === 'portfolio') {
      const entries = Object.entries(user.holdings || {}).filter(([, p]) => p && p.shares > 0);
      if (!entries.length) {
        return `<div style="padding:12px;color:#555;">현재 보유 중인 주식이 없습니다. [호가/매수매도] 탭에서 가용 포인트로 한국·미국 상위 100개 종목을 매수해 보십시오.</div>`;
      }
      return `
        <table class="st95-table">
          <thead>
            <tr>
              <th>시장</th>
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
                  st?.market === 'KR'
                    ? `<span class="st95-badge-kr">KR</span>`
                    : `<span class="st95-badge-us">US</span>`;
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
                      <button type="button" class="st95-btn sell" style="min-height:24px;padding:2px 6px;font-size:0.7rem;" data-st-sell-all="${safeEsc(
                        ticker
                      )}" data-st-sell-qty="${pos.shares}" ${isGuest ? 'disabled' : ''}>전량매도</button>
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
        return `<div style="padding:12px;color:#555;">전산 원장에 기록된 체결 내역이 없습니다.</div>`;
      }
      return `
        <table class="st95-table">
          <thead>
            <tr>
              <th>채널</th>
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
              .slice(0, 50)
              .map(o => {
                const timeStr = new Date(o.ts).toTimeString().slice(0, 8);
                const rPnl = o.type === 'SELL' ? roundPt2(o.realizedDelta || 0) : 0;
                const rCls = rPnl > 0 ? 'st95-pos' : rPnl < 0 ? 'st95-neg' : '';
                return `
                  <tr>
                    <td>${o.channel === 'OTC' ? '<span class="st95-badge-otc">OTC</span>' : '정규장'}</td>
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

    const krCount = state.stocks.filter(s => s.market === 'KR').length;
    const usCount = state.stocks.filter(s => s.market === 'US').length;
    const otcEligibleStocks = state.stocks.filter(s => isStockOffHoursEligible(s));

    const filteredStocks = state.stocks.filter(st => {
      if (state.marketFilter === 'KR') return st.market === 'KR';
      if (state.marketFilter === 'US') return st.market === 'US';
      if (state.marketFilter === 'OTC') return isStockOffHoursEligible(st);
      return true;
    });

    const ownedQty = user.holdings[selected.ticker]?.shares || 0;
    const rawSub =
      selected.currency === 'USD'
        ? ` ($${Number(selected.rawPrice || 0).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })})`
        : ` (${Number(selected.rawPrice || 0).toLocaleString('ko-KR')}원)`;
    const selectedOffHours = isStockOffHoursEligible(selected);

    return `
      <div style="display:flex;gap:4px;margin-bottom:6px;flex-wrap:wrap;align-items:center;">
        <button type="button" class="st95-btn ${state.marketFilter === 'ALL' ? 'active' : ''}" data-st-filter="ALL">전체 (${state.stocks.length})</button>
        <button type="button" class="st95-btn ${state.marketFilter === 'KR' ? 'active' : ''}" data-st-filter="KR">한국 상위 (${krCount})</button>
        <button type="button" class="st95-btn ${state.marketFilter === 'US' ? 'active' : ''}" data-st-filter="US">미국 상위 (${usCount})</button>
        <button type="button" class="st95-btn ${state.marketFilter === 'OTC' ? 'active' : ''}" data-st-filter="OTC">정규장 외 OTC (${otcEligibleStocks.length})</button>
      </div>

      <table class="st95-table">
        <thead>
          <tr>
            <th>시장</th>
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
              const isOtc = isStockOffHoursEligible(st);
              const badge = isOtc
                ? `<span class="st95-badge-otc">OTC</span>`
                : st.market === 'KR'
                ? `<span class="st95-badge-kr">KR</span>`
                : `<span class="st95-badge-us">US</span>`;
              const subNote =
                st.currency === 'USD'
                  ? ` <span style="color:#555;font-size:0.67rem;">($${Number(st.rawPrice || 0).toFixed(2)})</span>`
                  : ` <span style="color:#555;font-size:0.67rem;">(${Number(st.rawPrice || 0).toLocaleString('ko-KR')}원)</span>`;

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
          ${selectedOffHours ? ` · <span style="color:#b45309;font-weight:900;">[정규장 외 시간]</span>` : ''}
        </div>
        <label style="display:inline-flex;align-items:center;gap:4px;">
          수량:
          <input type="number" id="st95-qty" class="st95-input" style="width:78px;" min="0.01" step="any" value="1" ${
            isGuest ? 'disabled' : ''
          } />
        </label>
        <button type="button" class="st95-btn buy" id="st95-buy-btn" ${isGuest ? 'disabled' : ''}>매수 주문</button>
        <button type="button" class="st95-btn sell" id="st95-sell-btn" ${isGuest ? 'disabled' : ''}>매도 주문</button>
        ${
          selectedOffHours
            ? `<button type="button" class="st95-btn" id="st95-go-otc-btn">OTC 장외호가 등록</button>`
            : ''
        }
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
        clearInterval(liveAutoSyncTimer);
        liveAutoSyncTimer = null;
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

    container.querySelector('#st95-go-otc-btn')?.addEventListener('click', () => {
      beep('click');
      state.activeTab = 'otc';
      saveState();
      renderStonksApp(container);
    });

    container.querySelector('#st95-otc-ticker')?.addEventListener('change', e => {
      const st = getStock(e.target.value);
      const priceInput = container.querySelector('#st95-otc-price');
      if (st && priceInput) {
        priceInput.value = String(st.price);
      }
    });

    container.querySelector('#st95-otc-post-btn')?.addEventListener('click', () => {
      if (isGuest) return;
      const side = container.querySelector('#st95-otc-side')?.value || 'SELL';
      const ticker = container.querySelector('#st95-otc-ticker')?.value || selected.ticker;
      const qty = container.querySelector('#st95-otc-qty')?.value;
      const price = container.querySelector('#st95-otc-price')?.value;
      const res = createOtcListing(side, ticker, qty, price);
      setStatus(res.message, !res.ok);
    });

    container.querySelectorAll('[data-st-otc-accept]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (isGuest) return;
        const res = acceptOtcListing(btn.dataset.stOtcAccept);
        setStatus(res.message, !res.ok);
      });
    });

    container.querySelectorAll('[data-st-otc-cancel]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (isGuest) return;
        const res = cancelOtcListing(btn.dataset.stOtcCancel);
        setStatus(res.message, !res.ok);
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
    buy: (ticker, shares) => executeOrder('BUY', ticker, shares),
    sell: (ticker, shares) => executeOrder('SELL', ticker, shares),
    createOtcListing,
    acceptOtcListing,
    cancelOtcListing,
    getOtcListings: () => JSON.parse(JSON.stringify(state.otcListings || [])),
    awardPoints: awardArchivePoints,
    spendPoints: spendArchivePoints,
    getUserPoints,
    getRankings,
    getState: () => JSON.parse(JSON.stringify(state))
  };
})();
