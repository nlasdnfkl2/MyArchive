// ============================================================
// MY-ARCHIVE 95 OS — Floating & Desktop-Pinned Win95 Widgets Controller
// Analog/Digital Clock + Retro Tear-Off & Monthly Calendar + Sticky Memo + SysMon
// Standalone YouTube Playback + Playback Sync + Busan Lib Teacher Interview Widget
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.win95Widgets = 'v2026.12.09-desktop-clock-calendar-widgets';

  const WIDGET_STATE_KEY = 'myarchive95_widgets_state_v2';
  const WIDGET_PREFS_KEY = 'myarchive95_widgets_prefs_v1';
  const WIDGET_RESPONSIVE_STYLE_ID = 'win95-widget-responsive-guard-style';
  const BUSAN_INTERVIEW_URL = 'https://nlasdnfkl2.github.io/Imyong_Myeonjeob_LibTeacher_plus/';
  const BUSAN_INTERVIEW_TITLE = '부산 사서교사 2차 면접 대비';
  const FALLBACK_ALBUM_ART =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
        <rect width="96" height="96" fill="#222222"/>
        <rect x="8" y="8" width="80" height="80" fill="#ffd83b" stroke="#111111" stroke-width="3"/>
        <circle cx="48" cy="48" r="22" fill="#111111"/>
        <circle cx="48" cy="48" r="7" fill="#48dbfb"/>
      </svg>`
    );

  // 그라인더·톱·망치질 등 회색소음 랜덤 재생 풀
  const GRAY_NOISE_POOL = [
    {
      id: 'gn-1',
      title: 'Angle Grinder Noise 1 hour ASMR',
      tag: 'GRINDER',
      videoId: '2J68ncJd3nA',
      sourceUrl: 'https://www.youtube.com/watch?v=2J68ncJd3nA&t=2333s&pp=ygUHZ3JpbmRlcg%3D%3D'
    },
    {
      id: 'gn-2',
      title: 'ASMR 10 Hours Of Angle Grinder 💕',
      tag: 'GRINDER',
      videoId: 'vvbGUFe18ig',
      sourceUrl: 'https://www.youtube.com/watch?v=vvbGUFe18ig&t=2061s&pp=ygUHZ3JpbmRlcg%3D%3D'
    },
    {
      id: 'gn-3',
      title: 'Grass Trimmer Noise 1 Hour ASMR',
      tag: 'TRIMMER',
      videoId: 'PcMVl2bWxZw',
      sourceUrl: 'https://www.youtube.com/watch?v=PcMVl2bWxZw&t=207s'
    },
    {
      id: 'gn-4',
      title: '1 hour loop of Electric Saw Sound Effect for Construction',
      tag: 'ELECTRIC SAW',
      videoId: 'KKlqK8YptwE',
      sourceUrl: 'https://www.youtube.com/watch?v=KKlqK8YptwE'
    },
    {
      id: 'gn-5',
      title: 'Construction Site Sound Effects - 8 HOURS - with Video. Hammering, Hand Sawing Wood, Drilling etc',
      tag: 'CONSTRUCTION / SAW / DRILL',
      videoId: 'aJCilj7qMGg',
      sourceUrl: 'https://www.youtube.com/watch?v=aJCilj7qMGg&t=12932s&pp=0gcJCTcIAYcqIYzv'
    },
    {
      id: 'gn-6',
      title: '1 Hour Factory Background Ambience Sound',
      tag: 'FACTORY AMBIENCE',
      videoId: 'hWBfldtaqBs',
      sourceUrl: 'https://www.youtube.com/watch?v=hWBfldtaqBs'
    },
    {
      id: 'gn-7',
      title: 'Abracadabra ASMR - Fan sound 01 Industrial Air Con. Deep Low Rumbling Sound relaxation Study Sleep',
      tag: 'INDUSTRIAL FAN / AIR CON',
      videoId: 'RyP9_O4RuSw',
      sourceUrl: 'https://www.youtube.com/watch?v=RyP9_O4RuSw'
    },
    {
      id: 'gn-8',
      title: 'Big Industrial Fan With Mid Tone (Long With Fade)',
      tag: 'INDUSTRIAL FAN',
      videoId: 'hSvPwz55UdY',
      sourceUrl: 'https://www.youtube.com/watch?v=hSvPwz55UdY&pp=ygUUaW5kdXN0cmlhbCBmYW4gc291bmQ%3D'
    }
  ];

  const DEFAULT_TRACKS = [
    {
      id: 'trk-1',
      title: "Don't You (Forget About Me)",
      creator: 'Simple Minds',
      genre: '80s Synth Pop / Rock',
      rating: 5,
      review: '경쾌한 리듬과 웅장한 후렴이 기분을 끌어올리는 클래식 트랙.',
      coverUrl: 'https://i.ytimg.com/vi/CdqoNKCCt7A/hqdefault.jpg',
      durationSec: 263,
      videoId: 'CdqoNKCCt7A',
      sourceUrl: 'https://www.youtube.com/watch?v=CdqoNKCCt7A'
    },
    {
      id: 'trk-2',
      title: 'Take On Me',
      creator: 'a-ha',
      genre: '80s Synth Pop',
      rating: 5,
      review: '레트로 신스 리프와 시원한 고음이 돋보이는 대표곡.',
      coverUrl: 'https://i.ytimg.com/vi/djV11Xbc914/hqdefault.jpg',
      durationSec: 225,
      videoId: 'djV11Xbc914',
      sourceUrl: 'https://www.youtube.com/watch?v=djV11Xbc914'
    },
    {
      id: 'trk-3',
      title: 'lofi hip hop radio - beats to relax/study to',
      creator: 'Lofi Girl',
      genre: 'Lo-Fi / Study',
      rating: 5,
      review: '차분하게 집중하거나 휴식을 취할 때 틀어두기 좋은 로파이 사운드.',
      coverUrl: 'https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg',
      durationSec: 3600,
      videoId: 'jfKfPfyJRdk',
      sourceUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk'
    }
  ];

  // 옛날 벽걸이 일력용 양력 절기·기념일 및 1995년 감성 한줄 문구
  const RETRO_SOLAR_EVENTS = {
    '01-01': '신정 · 새해 첫날',
    '01-05': '소한(小寒)',
    '01-20': '대한(大寒)',
    '02-04': '입춘(立春) · 봄의 시작',
    '02-19': '우수(雨水)',
    '03-01': '삼일절',
    '03-06': '경칩(驚蟄)',
    '03-21': '춘분(春分)',
    '04-05': '식목일 · 청명(淸明)',
    '04-20': '곡우(穀雨)',
    '05-05': '어린이날 · 입하(立夏)',
    '05-08': '어버이날',
    '05-15': '스승의 날',
    '05-21': '소만(小滿)',
    '06-06': '현충일 · 망종(芒種)',
    '06-21': '하지(夏至)',
    '07-07': '소서(小暑)',
    '07-17': '제헌절',
    '07-23': '대서(大暑)',
    '08-08': '입추(立秋)',
    '08-15': '광복절',
    '08-23': '처서(處暑)',
    '09-08': '백로(白露)',
    '09-23': '추분(秋分)',
    '10-03': '개천절',
    '10-08': '한로(寒露)',
    '10-09': '한글날',
    '10-23': '상강(霜降)',
    '11-07': '입동(立冬)',
    '11-22': '소설(小雪)',
    '12-07': '대설(大雪)',
    '12-22': '동지(冬至)',
    '12-25': '성탄절'
  };

  const RETRO_DAILY_MOTTOES = [
    '오늘 읽은 한 줄이 내일의 생각의 뼈대가 된다.',
    '천리 길도 한 걸음부터, 서가의 책도 한 권부터.',
    '좋은 기록은 시간이 흐를수록 더 선명한 빛을 낸다.',
    '급할수록 돌아가고, 복잡한 날일수록 차분히 정리하자.',
    '음악 한 곡과 책 한 페이지가 지친 하루를 환기한다.',
    '작은 메모 하나가 훗날 가장 귀한 자료가 된다.',
    '어제보다 한 뼘 더 깊어진 시선으로 세상을 읽자.'
  ];

  const MOOD_PROFILES = {
    happy: {
      key: 'happy',
      label: '기쁨 · 설렘',
      accentBtn: 'yellow',
      keywords: [
        { word: '행복', weight: 4 },
        { word: '설렘', weight: 4 },
        { word: '신나', weight: 4 },
        { word: '밝은', weight: 3 },
        { word: '사랑', weight: 3 },
        { word: '청량', weight: 3.5 },
        { word: '기분', weight: 2 },
        { word: '여행', weight: 2.5 },
        { word: '드라이브', weight: 2.5 }
      ],
      genres: ['pop', 'synth', 'funk', 'disco', 'indie pop', 'j-pop', 'k-pop', '팝', '신스'],
      daytimeBonus: hour => (hour >= 9 && hour <= 18 ? 1.5 : 0.5),
      fallbackTracks: [
        {
          id: 'ai-happy-1',
          title: 'Walking On Sunshine',
          creator: 'Katrina & The Waves',
          genre: 'Pop Rock',
          rating: 5,
          review: '흐린 날도 단숨에 밝게 만들어 주는 경쾌한 에너지.',
          coverUrl: 'https://i.ytimg.com/vi/iPUmE-tne5U/hqdefault.jpg',
          durationSec: 239,
          videoId: 'iPUmE-tne5U',
          sourceUrl: 'https://www.youtube.com/watch?v=iPUmE-tne5U'
        },
        {
          id: 'ai-happy-2',
          title: 'Sunday Morning',
          creator: 'Maroon 5',
          genre: 'Soul Pop',
          rating: 4,
          review: '여유롭고 기분 좋은 미소가 지어지는 멜로디.',
          coverUrl: 'https://i.ytimg.com/vi/S2Cti12XBw4/hqdefault.jpg',
          durationSec: 244,
          videoId: 'S2Cti12XBw4',
          sourceUrl: 'https://www.youtube.com/watch?v=S2Cti12XBw4'
        }
      ]
    },
    sad: {
      key: 'sad',
      label: '센치 · 위로',
      accentBtn: 'sky',
      keywords: [
        { word: '슬픔', weight: 4 },
        { word: '위로', weight: 4.5 },
        { word: '눈물', weight: 3.5 },
        { word: '그리움', weight: 4 },
        { word: '감성', weight: 3 },
        { word: '잔잔', weight: 3 },
        { word: '이별', weight: 3.5 },
        { word: '비', weight: 3 },
        { word: '밤', weight: 2.5 }
      ],
      genres: ['ballad', 'r&b', 'acoustic', 'indie', '발라드', '어쿠스틱', '알앤비', '소울'],
      daytimeBonus: hour => (hour >= 21 || hour <= 4 ? 2.0 : 0.5),
      fallbackTracks: [
        {
          id: 'ai-sad-1',
          title: 'Fix You',
          creator: 'Coldplay',
          genre: 'Alternative Ballad',
          rating: 5,
          review: '조용히 감정을 받아주며 끝내 따뜻하게 감싸 안는 곡.',
          coverUrl: 'https://i.ytimg.com/vi/k4V3Mo61fJM/hqdefault.jpg',
          durationSec: 295,
          videoId: 'k4V3Mo61fJM',
          sourceUrl: 'https://www.youtube.com/watch?v=k4V3Mo61fJM'
        },
        {
          id: 'ai-sad-2',
          title: 'Yellow',
          creator: 'Coldplay',
          genre: 'Alternative Rock',
          rating: 5,
          review: '깊은 여운과 서정성이 오래 남는 감성 넘버.',
          coverUrl: 'https://i.ytimg.com/vi/yKNxeF4KMsY/hqdefault.jpg',
          durationSec: 269,
          videoId: 'yKNxeF4KMsY',
          sourceUrl: 'https://www.youtube.com/watch?v=yKNxeF4KMsY'
        }
      ]
    },
    burnout: {
      key: 'burnout',
      label: '번아웃 · 휴식',
      accentBtn: 'green',
      keywords: [
        { word: '휴식', weight: 4.5 },
        { word: '힐링', weight: 4.5 },
        { word: '번아웃', weight: 5 },
        { word: '지침', weight: 4 },
        { word: '여유', weight: 3.5 },
        { word: '산책', weight: 3 },
        { word: '로파이', weight: 4 },
        { word: 'lofi', weight: 4 },
        { word: 'ambient', weight: 4 }
      ],
      genres: ['lo-fi', 'lofi', 'ambient', 'chill', 'jazz', 'acoustic', '로파이', '앰비언트', '재즈'],
      daytimeBonus: hour => (hour >= 18 || hour <= 6 ? 1.8 : 1.0),
      fallbackTracks: [
        {
          id: 'ai-burn-1',
          title: 'lofi hip hop radio - beats to relax/study to',
          creator: 'Lofi Girl',
          genre: 'Lo-Fi / Chill',
          rating: 5,
          review: '생각의 속도를 늦추고 호흡을 고르게 해주는 차분한 비트.',
          coverUrl: 'https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg',
          durationSec: 3600,
          videoId: 'jfKfPfyJRdk',
          sourceUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk'
        },
        {
          id: 'ai-burn-2',
          title: 'Clair de Lune',
          creator: 'Claude Debussy',
          genre: 'Classical / Ambient',
          rating: 5,
          review: '긴장을 풀고 조용히 숨을 고르기 좋은 피아노 선율.',
          coverUrl: 'https://i.ytimg.com/vi/CvFH_6DNRCY/hqdefault.jpg',
          durationSec: 300,
          videoId: 'CvFH_6DNRCY',
          sourceUrl: 'https://www.youtube.com/watch?v=CvFH_6DNRCY'
        }
      ]
    },
    stress: {
      key: 'stress',
      label: '집중 · 환기',
      accentBtn: 'pink',
      keywords: [
        { word: '집중', weight: 4 },
        { word: '환기', weight: 4 },
        { word: '스트레스', weight: 4.5 },
        { word: '불안', weight: 3.5 },
        { word: '몰입', weight: 4 },
        { word: '에너지', weight: 3.5 },
        { word: '록', weight: 3 },
        { word: 'rock', weight: 3 },
        { word: 'electronic', weight: 3 }
      ],
      genres: ['rock', 'electronic', 'post-rock', 'instrumental', 'synthwave', '록', '일렉트로닉', '인스트루멘털'],
      daytimeBonus: hour => (hour >= 9 && hour <= 22 ? 1.5 : 0.5),
      fallbackTracks: [
        {
          id: 'ai-stress-1',
          title: 'synthwave radio - beats to chill/game to',
          creator: 'Lofi Girl Synthwave',
          genre: 'Synthwave / Focus',
          rating: 5,
          review: '잡념을 끊어내고 일정한 리듬으로 몰입하게 만드는 사운드.',
          coverUrl: 'https://i.ytimg.com/vi/4xDzrJKXOOY/hqdefault.jpg',
          durationSec: 3600,
          videoId: '4xDzrJKXOOY',
          sourceUrl: 'https://www.youtube.com/watch?v=4xDzrJKXOOY'
        },
        {
          id: 'ai-stress-2',
          title: 'Your Hand In Mine',
          creator: 'Explosions In The Sky',
          genre: 'Post-Rock',
          rating: 5,
          review: '차분히 쌓아 올리다 시원하게 터지는 전개가 답답함을 날려준다.',
          coverUrl: 'https://i.ytimg.com/vi/cdiY6kijYHE/hqdefault.jpg',
          durationSec: 497,
          videoId: 'cdiY6kijYHE',
          sourceUrl: 'https://www.youtube.com/watch?v=cdiY6kijYHE'
        }
      ]
    }
  };

  function loadWidgetPrefs() {
    try {
      const raw = localStorage.getItem(WIDGET_PREFS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveWidgetPrefs(patch) {
    try {
      const next = { ...loadWidgetPrefs(), ...patch };
      localStorage.setItem(WIDGET_PREFS_KEY, JSON.stringify(next));
    } catch {}
  }

  const savedPrefs = loadWidgetPrefs();

  const widgetStore = {
    widgets: new Map(),
    topZ: 320,
    desktopTopZ: 55,
    clockTimer: null,
    sysmonTimer: null,
    cdTimer: null,
    clockState: {
      mode: savedPrefs.clockMode === 'digital' ? 'digital' : 'analog' // 'analog' | 'digital'
    },
    calState: {
      viewMode: savedPrefs.calViewMode === 'monthly' ? 'monthly' : 'daily', // 'daily' (옛날 일력) | 'monthly' (월간 달력)
      year: new Date().getFullYear(),
      month: new Date().getMonth(),
      selectedDay: new Date().getDate()
    },
    memoState: {
      text: typeof savedPrefs.memoText === 'string'
        ? savedPrefs.memoText
        : '[바탕화면 메모]\n- 오늘 감상한 도서/음악 아카이브 등록\n- 스톡스 95 시세 점검',
      theme: savedPrefs.memoTheme || 'yellow' // 'yellow' | 'sky' | 'green'
    },
    cdState: {
      tracks: [...DEFAULT_TRACKS],
      index: 0,
      playing: false,
      elapsedSec: 0,
      syncStatus: '단독 YT 준비됨',
      lastEmitKey: ''
    },
    moodState: {
      moodKey: 'happy',
      customNote: '',
      lastPickedKey: '',
      currentRec: null
    },
    grayNoise: {
      lastId: '',
      current: null,
      spawnSeq: 0
    },
    standaloneYt: {
      videoId: '',
      title: '',
      playing: false,
      startSec: 0,
      startedAtMs: 0
    }
  };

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

  function formatMMSS(totalSec) {
    const sec = Math.max(0, Math.floor(Number(totalSec) || 0));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function extractYouTubeVideoId(urlOrId) {
    const raw = String(urlOrId || '').trim();
    if (!raw) return '';
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
      /[?&]v=([a-zA-Z0-9_-]{11})/
    ];
    for (const re of patterns) {
      const m = raw.match(re);
      if (m && m[1]) return m[1];
    }
    return '';
  }

  function resolveCoverUrl(rawCover, sourceUrl, videoId = '') {
    if (rawCover && /^https?:\/\//i.test(rawCover)) return rawCover;
    const vid = extractYouTubeVideoId(videoId || sourceUrl);
    if (vid) return `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
    return FALLBACK_ALBUM_ART;
  }

  function getViewportMetrics() {
    const vw = window.visualViewport?.width || window.innerWidth || 1024;
    const vh = window.visualViewport?.height || window.innerHeight || 768;
    const isMobile = vw <= 768;
    const topbarH = document.querySelector('.os-menubar, .top-menubar')?.offsetHeight || 34;
    const taskbarH = document.querySelector('.os-taskbar')?.offsetHeight || 38;
    return { vw, vh, isMobile, topbarH, taskbarH };
  }

  function syncWidgetViewportVars() {
    const { vh } = getViewportMetrics();
    if (vh > 0) {
      document.documentElement.style.setProperty('--app-vh', `${Math.round(vh)}px`);
    }
  }

  function clampWidgetPos(left, top, width = 280, height = 180) {
    const { vw, vh, isMobile, topbarH, taskbarH } = getViewportMetrics();
    const sidePad = isMobile ? 8 : 12;
    const w = Math.min(Math.max(140, Number(width) || 280), Math.max(140, vw - sidePad * 2));
    const h = Math.min(Math.max(96, Number(height) || 180), Math.max(96, vh - topbarH - taskbarH - 12));
    const minLeft = sidePad;
    const minTop = topbarH + 6;
    const maxLeft = Math.max(minLeft, vw - w - sidePad);
    const maxTop = Math.max(minTop, vh - h - taskbarH - 6);
    const safeLeft = Number.isFinite(Number(left))
      ? Math.min(maxLeft, Math.max(minLeft, Number(left)))
      : minLeft;
    const safeTop = Number.isFinite(Number(top))
      ? Math.min(maxTop, Math.max(minTop, Number(top)))
      : minTop;
    return { left: safeLeft, top: safeTop, width: w, height: h };
  }

  function getRightDesktopAnchor(width = 236, topOffset = 52) {
    const { vw, isMobile } = getViewportMetrics();
    if (isMobile) return { left: 12, top: topOffset };
    return {
      left: Math.max(16, vw - width - 18),
      top: topOffset
    };
  }

  function getSafeRandomWidgetPos(width = 320, height = 230) {
    const { vw, vh, isMobile, topbarH, taskbarH } = getViewportMetrics();
    const sidePad = isMobile ? 8 : 12;
    const w = Math.min(Math.max(140, Number(width) || 320), Math.max(140, vw - sidePad * 2));
    const h = Math.min(Math.max(96, Number(height) || 230), Math.max(96, vh - topbarH - taskbarH - 12));
    const minLeft = sidePad;
    const minTop = topbarH + 6;
    const maxLeft = Math.max(minLeft, vw - w - sidePad);
    const maxTop = Math.max(minTop, vh - h - taskbarH - 6);

    const randLeft = minLeft + Math.random() * Math.max(0, maxLeft - minLeft);
    const randTop = minTop + Math.random() * Math.max(0, maxTop - minTop);
    return clampWidgetPos(Math.round(randLeft), Math.round(randTop), w, h);
  }

  function loadSavedWidgetPositions() {
    try {
      const raw = localStorage.getItem(WIDGET_STATE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveWidgetPosition(id, left, top, open, desktopPinned) {
    try {
      const all = loadSavedWidgetPositions();
      const prev = all[id] || {};
      all[id] = {
        left: typeof left === 'number' ? left : prev.left,
        top: typeof top === 'number' ? top : prev.top,
        open: typeof open === 'boolean' ? open : Boolean(prev.open),
        desktopPinned: typeof desktopPinned === 'boolean' ? desktopPinned : Boolean(prev.desktopPinned)
      };
      localStorage.setItem(WIDGET_STATE_KEY, JSON.stringify(all));
    } catch {}
  }

  function stopWidgetMedia(el) {
    if (!el) return;
    el.querySelectorAll('audio, video').forEach(media => {
      try {
        media.pause();
        media.currentTime = 0;
      } catch {}
    });
    el.querySelectorAll('iframe').forEach(frame => {
      try {
        frame.setAttribute('src', 'about:blank');
      } catch {}
    });
    if (el.id === 'widget-cd-player') {
      widgetStore.standaloneYt.playing = false;
      widgetStore.standaloneYt.videoId = '';
      widgetStore.standaloneYt.startedAtMs = 0;
    }
  }

  function ensureWidgetStyles() {
    if (!document.getElementById('win95-widget-style')) {
      const style = document.createElement('style');
      style.id = 'win95-widget-style';
      style.textContent = `
        .w95-widget {
          position: fixed;
          z-index: 320;
          background: #c0c0c0;
          border-top: 2px solid #ffffff;
          border-left: 2px solid #ffffff;
          border-right: 2px solid #111111;
          border-bottom: 2px solid #111111;
          box-shadow: 3px 3px 0px rgba(17, 17, 17, 0.85), inset 1px 1px 0px #dfdfdf, inset -1px -1px 0px #808080;
          font-family: 'Pretendard Variable', Pretendard, 'Consolas', sans-serif;
          color: #111111;
          user-select: none;
          pointer-events: auto;
          touch-action: manipulation;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
        }
        /* 바탕화면 고정(Desktop Pinned) 모드: 실행 중인 프로그램 창(.os-window) 아래, 바탕화면 아이콘 위에 배치 */
        .w95-widget.desktop-pinned {
          z-index: 48;
          box-shadow: 2px 2px 0px rgba(0, 0, 0, 0.55), inset 1px 1px 0px #dfdfdf, inset -1px -1px 0px #808080;
        }
        .w95-widget.desktop-pinned .w95-w-titlebar {
          background: linear-gradient(90deg, #005a5a 0%, #008080 100%);
        }
        .w95-widget.desktop-pinned.active .w95-w-titlebar {
          background: linear-gradient(90deg, #004d4d 0%, #007373 100%);
        }
        .w95-widget.hidden {
          display: none !important;
        }
        .w95-w-titlebar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          padding: 3px 5px;
          background: #808080;
          color: #ffffff;
          font-size: 0.78rem;
          font-weight: 900;
          cursor: grab;
          touch-action: none;
          flex-shrink: 0;
        }
        .w95-widget.active .w95-w-titlebar {
          background: linear-gradient(90deg, #000080 0%, #1084d0 100%);
        }
        .w95-w-titlebar:active {
          cursor: grabbing;
        }
        .w95-w-title-left {
          display: flex;
          align-items: center;
          gap: 5px;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .w95-w-btns {
          display: flex;
          align-items: center;
          gap: 2px;
          flex-shrink: 0;
        }
        .w95-w-btn {
          min-width: 24px;
          min-height: 24px;
          padding: 0 4px;
          background: #c0c0c0;
          color: #111111;
          border-top: 1.5px solid #ffffff;
          border-left: 1.5px solid #ffffff;
          border-right: 1.5px solid #111111;
          border-bottom: 1.5px solid #111111;
          font-family: 'Consolas', monospace;
          font-size: 0.68rem;
          font-weight: 900;
          line-height: 1;
          cursor: pointer;
          touch-action: manipulation;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .w95-w-btn.pin-on {
          background: #ffd83b;
          color: #111111;
        }
        .w95-w-btn:active {
          border-top: 1.5px solid #111111;
          border-left: 1.5px solid #111111;
          border-right: 1.5px solid #ffffff;
          border-bottom: 1.5px solid #ffffff;
        }
        .w95-w-body {
          padding: 9px;
          min-width: 0;
          overflow-y: auto;
          overflow-x: hidden;
          touch-action: manipulation;
          -webkit-overflow-scrolling: touch;
        }

        /* ── Clock 95 (Analog & Digital) ── */
        .w95-clock-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4px;
          margin-bottom: 6px;
        }
        .w95-clock-analog-wrap {
          background: #dfdfdf;
          border-top: 2px solid #808080;
          border-left: 2px solid #808080;
          border-right: 2px solid #ffffff;
          border-bottom: 2px solid #ffffff;
          padding: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        .w95-clock-lcd {
          background: #111111;
          color: #ffd83b;
          border-top: 2px solid #808080;
          border-left: 2px solid #808080;
          border-right: 2px solid #ffffff;
          border-bottom: 2px solid #ffffff;
          padding: 8px 10px;
          font-family: 'Consolas', monospace;
          text-align: center;
        }
        .w95-clock-main {
          font-size: 1.24rem;
          font-weight: 900;
          letter-spacing: 0.04em;
        }
        .w95-clock-sub {
          font-size: 0.72rem;
          color: #48dbfb;
          margin-top: 2px;
        }

        /* ── Old-Style Tear-off Daily & Monthly Calendar 95 ── */
        .w95-cal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4px;
          margin-bottom: 6px;
          background: #000080;
          color: #ffffff;
          padding: 3px 5px;
          font-family: 'Consolas', monospace;
          font-size: 0.76rem;
          font-weight: 900;
        }
        .w95-cal-nav-btn {
          min-height: 26px;
          background: #c0c0c0;
          color: #111111;
          border-top: 1.5px solid #ffffff;
          border-left: 1.5px solid #ffffff;
          border-right: 1.5px solid #111111;
          border-bottom: 1.5px solid #111111;
          font-family: 'Consolas', monospace;
          font-size: 0.7rem;
          font-weight: 900;
          padding: 2px 6px;
          cursor: pointer;
          touch-action: manipulation;
          flex-shrink: 0;
        }
        .w95-cal-nav-btn.active {
          background: #ffd83b;
        }
        .w95-cal-nav-btn:active {
          border-top: 1.5px solid #111111;
          border-left: 1.5px solid #111111;
          border-right: 1.5px solid #ffffff;
          border-bottom: 1.5px solid #ffffff;
        }
        /* 옛날 벽걸이 일력 시트 */
        .w95-daily-sheet {
          background: #fffef7;
          border: 2px solid #111111;
          box-shadow: inset 0 0 0 2px #e8e2cc;
          overflow: hidden;
        }
        .w95-daily-binding {
          height: 12px;
          background: repeating-linear-gradient(
            90deg,
            #8b0000 0px,
            #8b0000 14px,
            #ffd83b 14px,
            #ffd83b 18px
          );
          border-bottom: 2px solid #111111;
          display: flex;
          align-items: center;
          justify-content: space-around;
        }
        .w95-daily-hole {
          width: 6px;
          height: 6px;
          background: #c0c0c0;
          border: 1px solid #111111;
          border-radius: 50%;
        }
        .w95-daily-top-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 5px 8px 2px;
          font-family: 'Consolas', monospace;
          font-size: 0.74rem;
          font-weight: 900;
          color: #222222;
        }
        .w95-daily-num {
          font-family: 'Consolas', 'Arial Black', sans-serif;
          font-size: 3.1rem;
          line-height: 1;
          font-weight: 900;
          text-align: center;
          padding: 2px 0 4px;
          letter-spacing: -0.03em;
          color: #111111;
        }
        .w95-daily-num.sun { color: #c00000; }
        .w95-daily-num.sat { color: #0000a8; }
        .w95-daily-dow-bar {
          text-align: center;
          font-size: 0.82rem;
          font-weight: 900;
          padding: 2px 6px;
          margin: 0 8px 6px;
          border-top: 1.5px solid #111111;
          border-bottom: 1.5px solid #111111;
          background: #f5f0dc;
        }
        .w95-daily-dow-bar.sun { color: #c00000; }
        .w95-daily-dow-bar.sat { color: #0000a8; }
        .w95-daily-event-tag {
          margin: 0 8px 6px;
          padding: 3px 6px;
          background: #ffe8e8;
          border: 1px solid #c00000;
          color: #900000;
          font-size: 0.71rem;
          font-weight: 900;
          text-align: center;
        }
        .w95-daily-motto {
          margin: 0 8px 8px;
          padding: 5px 6px;
          background: #f7f7f7;
          border: 1px dashed #666666;
          font-size: 0.71rem;
          font-weight: 700;
          color: #222222;
          line-height: 1.35;
          text-align: center;
          word-break: keep-all;
        }
        .w95-cal-grid {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 2px;
          background: #ffffff;
          border-top: 2px solid #808080;
          border-left: 2px solid #808080;
          border-right: 2px solid #ffffff;
          border-bottom: 2px solid #ffffff;
          padding: 4px;
          font-family: 'Consolas', monospace;
          font-size: 0.72rem;
          text-align: center;
        }
        .w95-cal-dow {
          font-weight: 900;
          padding: 2px 0;
          border-bottom: 1px solid #c0c0c0;
          color: #222222;
        }
        .w95-cal-dow.sun { color: #c00000; }
        .w95-cal-dow.sat { color: #0000a8; }
        .w95-cal-day {
          position: relative;
          padding: 4px 0;
          font-weight: 700;
          cursor: pointer;
          touch-action: manipulation;
          border: 1px solid transparent;
          min-width: 0;
        }
        .w95-cal-day:hover:not(.empty) {
          background: #dfdfdf;
          border: 1px dotted #111111;
        }
        .w95-cal-day.sun { color: #c00000; }
        .w95-cal-day.sat { color: #0000a8; }
        .w95-cal-day.has-log::after {
          content: '';
          position: absolute;
          bottom: 1px;
          left: 50%;
          transform: translateX(-50%);
          width: 4px;
          height: 4px;
          background: #008000;
        }
        .w95-cal-day.today {
          background: #ffd83b;
          color: #111111 !important;
          font-weight: 900;
          border: 1px solid #111111;
        }
        .w95-cal-day.selected:not(.today) {
          background: #000080;
          color: #ffffff !important;
          font-weight: 900;
        }
        .w95-cal-footer {
          margin-top: 6px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4px;
          font-family: 'Consolas', monospace;
          font-size: 0.69rem;
          font-weight: 800;
          color: #222222;
        }
        .w95-cal-log-box {
          margin-top: 6px;
          padding: 4px 6px;
          background: #eef7ff;
          border: 1px solid #000080;
          font-size: 0.7rem;
          font-weight: 800;
          color: #000080;
          line-height: 1.35;
        }

        /* ── Sticky Note 95 ── */
        .w95-memo-area {
          width: 100%;
          min-height: 112px;
          box-sizing: border-box;
          resize: vertical;
          padding: 7px 8px;
          font-family: 'Pretendard Variable', Pretendard, 'Consolas', sans-serif;
          font-size: 0.78rem;
          font-weight: 700;
          line-height: 1.45;
          color: #111111;
          background: #fff68f;
          border-top: 2px solid #808080;
          border-left: 2px solid #808080;
          border-right: 2px solid #ffffff;
          border-bottom: 2px solid #ffffff;
          user-select: text;
          touch-action: manipulation;
        }
        .w95-memo-area.sky { background: #ccf2ff; }
        .w95-memo-area.green { background: #d4f8d4; }

        /* ── SysMon 95 ── */
        .w95-sysmon-screen {
          background: #111111;
          color: #00ff66;
          border-top: 2px solid #808080;
          border-left: 2px solid #808080;
          border-right: 2px solid #ffffff;
          border-bottom: 2px solid #ffffff;
          padding: 7px 8px;
          font-family: 'Consolas', monospace;
          font-size: 0.72rem;
        }
        .w95-sysmon-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
        }
        .w95-sysmon-bars {
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          gap: 2px;
          height: 26px;
          align-items: end;
          margin-top: 6px;
          padding-top: 4px;
          border-top: 1px solid #333333;
        }
        .w95-sysmon-bar {
          background: #00ff66;
          min-height: 3px;
          transition: height 0.25s steps(4, end);
        }

        /* ── Desktop Floating Widget Tray Button ── */
        #w95-desktop-widget-tray {
          position: fixed;
          right: 12px;
          bottom: 46px;
          z-index: 260;
          display: flex;
          align-items: center;
          gap: 4px;
          background: #c0c0c0;
          border-top: 2px solid #ffffff;
          border-left: 2px solid #ffffff;
          border-right: 2px solid #111111;
          border-bottom: 2px solid #111111;
          box-shadow: 2px 2px 0 #111111;
          padding: 3px 6px;
          font-family: 'Consolas', monospace;
          font-size: 0.72rem;
          font-weight: 900;
        }
        #w95-desktop-widget-tray button {
          min-height: 26px;
          padding: 2px 7px;
          background: #c0c0c0;
          color: #111111;
          border-top: 1.5px solid #ffffff;
          border-left: 1.5px solid #ffffff;
          border-right: 1.5px solid #111111;
          border-bottom: 1.5px solid #111111;
          font-family: 'Consolas', monospace;
          font-size: 0.71rem;
          font-weight: 900;
          cursor: pointer;
        }
        #w95-desktop-widget-tray button:active {
          border-top: 1.5px solid #111111;
          border-left: 1.5px solid #111111;
          border-right: 1.5px solid #ffffff;
          border-bottom: 1.5px solid #ffffff;
        }

        /* ── CD Player & Mood Music & Interview ── */
        .w95-cd-top {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
          min-width: 0;
        }
        .w95-cd-art {
          width: 66px;
          height: 66px;
          object-fit: contain;
          background-color: #111111;
          flex-shrink: 0;
          border-top: 2px solid #808080;
          border-left: 2px solid #808080;
          border-right: 2px solid #ffffff;
          border-bottom: 2px solid #ffffff;
        }
        .w95-cd-meta {
          min-width: 0;
          flex: 1;
        }
        .w95-cd-artist {
          font-size: 0.86rem;
          font-weight: 800;
          color: #111111;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-bottom: 2px;
        }
        .w95-cd-track {
          font-size: 0.84rem;
          font-weight: 700;
          color: #222222;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .w95-cd-sync-tag {
          margin-top: 4px;
          font-family: 'Consolas', monospace;
          font-size: 0.68rem;
          font-weight: 800;
          color: #000080;
          background: #dfdfdf;
          border: 1px solid #808080;
          padding: 1px 5px;
          display: inline-block;
          max-width: 100%;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .w95-cd-yt-slot {
          width: 100%;
          height: 54px;
          background: #111111;
          border-top: 2px solid #808080;
          border-left: 2px solid #808080;
          border-right: 2px solid #ffffff;
          border-bottom: 2px solid #ffffff;
          margin-bottom: 8px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Consolas', monospace;
          font-size: 0.68rem;
          color: #a0e9ff;
          padding: 0 6px;
          text-align: center;
          box-sizing: border-box;
        }
        .w95-cd-yt-slot iframe {
          width: 100%;
          height: 100%;
          border: 0;
          display: block;
        }
        .w95-cd-time-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-family: 'Consolas', monospace;
          font-size: 0.74rem;
          font-weight: 800;
          margin-bottom: 8px;
          min-width: 0;
        }
        .w95-cd-track-bar {
          position: relative;
          flex: 1;
          min-width: 48px;
          height: 16px;
          background: #c0c0c0;
          border-top: 2px solid #808080;
          border-left: 2px solid #808080;
          border-right: 2px solid #ffffff;
          border-bottom: 2px solid #ffffff;
          cursor: pointer;
          touch-action: manipulation;
        }
        .w95-cd-fill {
          height: 100%;
          width: 0%;
          background: #000080;
        }
        .w95-cd-thumb {
          position: absolute;
          top: -1px;
          width: 10px;
          height: 14px;
          background: #c0c0c0;
          border-top: 2px solid #ffffff;
          border-left: 2px solid #ffffff;
          border-right: 2px solid #111111;
          border-bottom: 2px solid #111111;
          transform: translateX(-50%);
        }
        .w95-cd-controls {
          display: grid;
          grid-template-columns: 1.4fr 1fr 1fr 0.9fr;
          gap: 5px;
        }
        .w95-cd-btn {
          min-height: 36px;
          min-width: 0;
          background: #c0c0c0;
          color: #111111;
          border-top: 2px solid #ffffff;
          border-left: 2px solid #ffffff;
          border-right: 2px solid #111111;
          border-bottom: 2px solid #111111;
          box-shadow: inset -1px -1px 0 #808080;
          font-family: 'Consolas', monospace;
          font-size: 0.82rem;
          font-weight: 900;
          cursor: pointer;
          touch-action: manipulation;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 4px 6px;
        }
        .w95-cd-btn:active,
        .w95-cd-btn.pressed {
          border-top: 2px solid #111111;
          border-left: 2px solid #111111;
          border-right: 2px solid #ffffff;
          border-bottom: 2px solid #ffffff;
          box-shadow: inset 1px 1px 0 #808080;
          background: #b5b5b5;
        }
        .w95-mood-chips {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 5px;
          margin-bottom: 8px;
        }
        .w95-mini-btn {
          min-height: 36px;
          padding: 6px 8px;
          min-width: 0;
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
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          box-sizing: border-box;
        }
        .w95-mini-btn:active,
        .w95-mini-btn.active {
          background: #ffd83b;
          border-top: 2px solid #111111;
          border-left: 2px solid #111111;
          border-right: 2px solid #ffffff;
          border-bottom: 2px solid #ffffff;
        }
        .w95-mini-btn.sky.active { background: #48dbfb; }
        .w95-mini-btn.green.active { background: #2ed573; }
        .w95-mini-btn.pink.active { background: #ff9ff3; }
        .w95-mini-btn.gray-noise {
          background: #a8a8a8;
          color: #111111;
          font-family: 'Consolas', monospace;
          font-size: 0.72rem;
          letter-spacing: 0.02em;
        }
        .w95-mini-btn.gray-noise:hover { background: #969696; }
        .w95-mood-input {
          width: 100%;
          min-height: 36px;
          box-sizing: border-box;
          padding: 6px 8px;
          font-size: 0.78rem;
          font-weight: 700;
          background: #ffffff;
          color: #111111;
          border-top: 2px solid #808080;
          border-left: 2px solid #808080;
          border-right: 2px solid #ffffff;
          border-bottom: 2px solid #ffffff;
          margin-bottom: 8px;
          user-select: text;
          touch-action: manipulation;
          min-width: 0;
        }
        .w95-mood-card {
          background: #fffdf2;
          border: 2px solid #111111;
          padding: 8px;
          margin-bottom: 8px;
          min-width: 0;
        }
        .w95-mood-reason {
          font-size: 0.7rem;
          font-weight: 800;
          color: #000080;
          background: #e8f4ff;
          border: 1px solid #111111;
          padding: 4px 6px;
          margin-top: 6px;
          line-height: 1.35;
          word-break: break-word;
        }
        .w95-interview-box {
          background: #fffdf2;
          border: 2px solid #111111;
          padding: 8px;
          margin-bottom: 8px;
        }
        .w95-interview-badge {
          display: inline-block;
          background: #000080;
          color: #ffd83b;
          font-family: 'Consolas', monospace;
          font-size: 0.68rem;
          font-weight: 900;
          padding: 1px 6px;
          margin-bottom: 4px;
        }
        .w95-interview-url {
          font-family: 'Consolas', monospace;
          font-size: 0.68rem;
          color: #333333;
          background: #efefef;
          border: 1px solid #999999;
          padding: 4px 6px;
          word-break: break-all;
          margin-top: 6px;
        }
      `;
      document.head.appendChild(style);
    }

    if (!document.getElementById(WIDGET_RESPONSIVE_STYLE_ID)) {
      const rStyle = document.createElement('style');
      rStyle.id = WIDGET_RESPONSIVE_STYLE_ID;
      rStyle.textContent = `
        @media (max-width: 768px) {
          .w95-widget {
            max-width: calc(100vw - 16px) !important;
            max-height: calc(var(--app-vh, 100vh) - 92px) !important;
          }
          .w95-w-body {
            padding: 8px !important;
          }
          .w95-w-btn {
            min-width: 28px !important;
            min-height: 28px !important;
          }
          .w95-cd-art {
            width: 54px !important;
            height: 54px !important;
          }
          .w95-clock-main {
            font-size: 1.08rem !important;
          }
          .w95-cd-btn,
          .w95-mini-btn,
          .w95-cal-nav-btn {
            min-height: 36px !important;
            touch-action: manipulation !important;
          }
          #w95-desktop-widget-tray {
            right: 8px !important;
            bottom: 44px !important;
          }
        }
        @media (max-width: 480px) {
          .w95-cd-controls {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
          .w95-mood-chips {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
          .w95-mini-btn {
            font-size: 0.72rem !important;
            padding: 6px 6px !important;
          }
        }
      `;
      document.head.appendChild(rStyle);
    }
  }

  function applyDesktopPinState(el, id, pinned, persist = true) {
    if (!el) return;
    const isPinned = Boolean(pinned);
    el.classList.toggle('desktop-pinned', isPinned);
    const pinBtn = el.querySelector('[data-w-act="pin"]');
    if (pinBtn) {
      pinBtn.textContent = isPinned ? 'DESK' : 'TOP';
      pinBtn.classList.toggle('pin-on', isPinned);
      pinBtn.title = isPinned
        ? '바탕화면 고정됨 (클릭 시 항상 위 플로팅으로 전환)'
        : '항상 위 플로팅 중 (클릭 시 바탕화면 배경으로 고정)';
    }
    if (isPinned) {
      widgetStore.desktopTopZ = Math.min(85, widgetStore.desktopTopZ + 1);
      el.style.zIndex = String(widgetStore.desktopTopZ);
    } else {
      widgetStore.topZ += 1;
      el.style.zIndex = String(widgetStore.topZ);
    }
    if (persist) {
      saveWidgetPosition(id, el.offsetLeft, el.offsetTop, !el.classList.contains('hidden'), isPinned);
    }
  }

  function focusWidget(id) {
    const target = widgetStore.widgets.get(id);
    const isPinned = target?.classList.contains('desktop-pinned');
    if (isPinned) {
      widgetStore.desktopTopZ = widgetStore.desktopTopZ >= 85 ? 48 : widgetStore.desktopTopZ + 1;
      widgetStore.widgets.forEach((el, key) => {
        el.classList.toggle('active', key === id);
        if (key === id) el.style.zIndex = String(widgetStore.desktopTopZ);
      });
    } else {
      widgetStore.topZ += 1;
      widgetStore.widgets.forEach((el, key) => {
        el.classList.toggle('active', key === id);
        if (key === id) el.style.zIndex = String(widgetStore.topZ);
      });
    }
  }

  function makeDraggable(el, id, { persistPosition = true } = {}) {
    const bar = el.querySelector('.w95-w-titlebar');
    if (!bar || bar.dataset.dragBound === 'true') return;
    bar.dataset.dragBound = 'true';

    bar.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target.closest('.w95-w-btn, button, a, input, textarea')) return;
      e.preventDefault();
      e.stopPropagation();
      focusWidget(id);

      const pointerId = e.pointerId;
      try {
        bar.setPointerCapture(pointerId);
      } catch {}

      const startX = e.clientX;
      const startY = e.clientY;
      const rect = el.getBoundingClientRect();
      const origLeft = rect.left;
      const origTop = rect.top;

      const onMove = moveEvent => {
        if (moveEvent.pointerId !== undefined && moveEvent.pointerId !== pointerId) return;
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        const clamped = clampWidgetPos(
          origLeft + dx,
          origTop + dy,
          el.offsetWidth || 260,
          el.offsetHeight || 160
        );
        el.style.left = `${clamped.left}px`;
        el.style.top = `${clamped.top}px`;
      };

      const onUp = upEvent => {
        if (upEvent.pointerId !== undefined && upEvent.pointerId !== pointerId) return;
        try {
          bar.releasePointerCapture(pointerId);
        } catch {}
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);

        const finalRect = el.getBoundingClientRect();
        const savedPos = clampWidgetPos(
          Math.round(finalRect.left),
          Math.round(finalRect.top),
          el.offsetWidth || 260,
          el.offsetHeight || 160
        );
        if (persistPosition) {
          saveWidgetPosition(
            id,
            savedPos.left,
            savedPos.top,
            !el.classList.contains('hidden'),
            el.classList.contains('desktop-pinned')
          );
        }
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });
  }

  function createWidgetShell({
    id,
    title,
    iconSvg,
    width,
    defaultLeft,
    defaultTop,
    defaultDesktopPinned = false,
    bodyHtml,
    persistPosition = true,
    destroyOnClose = false
  }) {
    ensureWidgetStyles();
    syncWidgetViewportVars();
    const w = Number(width) || 260;
    const saved = persistPosition ? (loadSavedWidgetPositions()[id] || {}) : {};
    const resolvedPinned =
      typeof saved.desktopPinned === 'boolean' ? saved.desktopPinned : Boolean(defaultDesktopPinned);

    if (!destroyOnClose && widgetStore.widgets.has(id)) {
      const existing = widgetStore.widgets.get(id);
      existing.classList.remove('hidden');
      const curRect = existing.getBoundingClientRect();
      const safePos = clampWidgetPos(
        curRect.left || defaultLeft || 120,
        curRect.top || defaultTop || 80,
        existing.offsetWidth || w,
        existing.offsetHeight || 180
      );
      existing.style.width = `${safePos.width}px`;
      existing.style.left = `${safePos.left}px`;
      existing.style.top = `${safePos.top}px`;
      applyDesktopPinState(existing, id, resolvedPinned, persistPosition);
      focusWidget(id);
      return existing;
    }

    const rawLeft = typeof saved.left === 'number' ? saved.left : (defaultLeft ?? 120);
    const rawTop = typeof saved.top === 'number' ? saved.top : (defaultTop ?? 80);
    const { left, top, width: fitW } = clampWidgetPos(rawLeft, rawTop, w, 180);

    const el = document.createElement('div');
    el.className = 'w95-widget';
    el.id = id;
    el.style.width = `${fitW}px`;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;

    el.innerHTML = `
      <div class="w95-w-titlebar">
        <div class="w95-w-title-left">
          ${iconSvg || ''}
          <span>${safeEsc(title)}</span>
        </div>
        <div class="w95-w-btns">
          <button type="button" class="w95-w-btn" data-w-act="pin" title="바탕화면 고정 / 플로팅 전환">${resolvedPinned ? 'DESK' : 'TOP'}</button>
          <button type="button" class="w95-w-btn" data-w-act="min" title="최소화">_</button>
          <button type="button" class="w95-w-btn" data-w-act="close" title="닫기">X</button>
        </div>
      </div>
      <div class="w95-w-body">${bodyHtml}</div>
    `;

    el.addEventListener('pointerdown', () => focusWidget(id));
    el.querySelector('[data-w-act="pin"]')?.addEventListener('click', () => {
      beep('click');
      const nextPin = !el.classList.contains('desktop-pinned');
      applyDesktopPinState(el, id, nextPin, persistPosition);
    });
    el.querySelector('[data-w-act="min"]')?.addEventListener('click', () => {
      beep('click');
      el.classList.add('hidden');
      if (persistPosition) {
        saveWidgetPosition(id, el.offsetLeft, el.offsetTop, false, el.classList.contains('desktop-pinned'));
      }
    });
    el.querySelector('[data-w-act="close"]')?.addEventListener('click', () => {
      beep('close');
      stopWidgetMedia(el);
      if (id === 'widget-cd-player') {
        widgetStore.cdState.playing = false;
        widgetStore.cdState.syncStatus = '닫힘 (정지됨)';
        emitPlaybackSync('stop');
      }
      if (destroyOnClose) {
        widgetStore.widgets.delete(id);
        el.remove();
      } else {
        el.classList.add('hidden');
        if (persistPosition) {
          saveWidgetPosition(id, el.offsetLeft, el.offsetTop, false, el.classList.contains('desktop-pinned'));
        }
      }
    });

    (document.getElementById('dynamic-windows-container') || document.body).appendChild(el);
    widgetStore.widgets.set(id, el);
    makeDraggable(el, id, { persistPosition });
    applyDesktopPinState(el, id, resolvedPinned, persistPosition);
    focusWidget(id);
    return el;
  }

  // ------------------------------------------------------------
  // 1. 단독 유튜브 탐색/재생 엔진 & 주크박스 상태 양방향 동기화
  // ------------------------------------------------------------
  function getAllKnownTracksPool() {
    const list = [];
    const seen = new Set();

    const addItem = raw => {
      if (!raw || !raw.title) return;
      const title = String(raw.title).trim();
      const creator = String(raw.creator || raw.artist || 'Unknown Artist').trim();
      const sourceUrl = String(raw.sourceUrl || raw.url || raw.youtubeUrl || '').trim();
      const videoId = extractYouTubeVideoId(raw.videoId || sourceUrl);
      const key = `${title.toLowerCase()}|${creator.toLowerCase()}|${videoId}`;
      if (seen.has(key)) return;
      seen.add(key);

      list.push({
        id: raw.id || `trk-${list.length}`,
        title,
        creator,
        genre: String(raw.genre || '음악'),
        rating: Number(raw.rating) || 4,
        review: String(raw.review || ''),
        coverUrl: resolveCoverUrl(raw.coverUrl, sourceUrl, videoId),
        durationSec: Number(raw.durationSec) || 225,
        videoId,
        sourceUrl: sourceUrl || (videoId ? `https://www.youtube.com/watch?v=${videoId}` : '')
      });
    };

    DEFAULT_TRACKS.forEach(addItem);
    Object.values(MOOD_PROFILES).forEach(prof => {
      (prof.fallbackTracks || []).forEach(addItem);
    });
    if (Array.isArray(window.jukeboxPlaylist)) {
      window.jukeboxPlaylist.forEach(addItem);
    }
    if (Array.isArray(window.archiveItems)) {
      window.archiveItems.forEach(addItem);
    }
    return list;
  }

  function resolveTrackYouTubeSource(track) {
    if (!track) return DEFAULT_TRACKS[0];
    const directUrl = String(track.sourceUrl || track.url || track.youtubeUrl || '').trim();
    const directVid = extractYouTubeVideoId(track.videoId || directUrl);
    if (directVid) {
      return {
        ...track,
        videoId: directVid,
        sourceUrl: directUrl || `https://www.youtube.com/watch?v=${directVid}`,
        coverUrl: resolveCoverUrl(track.coverUrl, directUrl, directVid)
      };
    }

    const queryText = `${track.title || ''} ${track.creator || ''} ${track.genre || ''} ${track.review || ''}`
      .toLowerCase()
      .trim();
    const tokens = queryText
      .split(/[\s,./!?;:()\-]+/)
      .map(t => t.trim())
      .filter(t => t.length >= 2);

    const candidates = getAllKnownTracksPool().filter(item => Boolean(item.videoId));
    let bestMatch = null;
    let bestScore = -1;

    for (const cand of candidates) {
      const hay = `${cand.title} ${cand.creator} ${cand.genre} ${cand.review}`.toLowerCase();
      let score = 0;
      if (cand.title.toLowerCase() === String(track.title || '').toLowerCase()) score += 20;
      if (cand.creator.toLowerCase() === String(track.creator || '').toLowerCase()) score += 10;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 3;
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = cand;
      }
    }

    const chosen = bestMatch || DEFAULT_TRACKS[0];
    return {
      ...track,
      videoId: chosen.videoId,
      sourceUrl: chosen.sourceUrl || `https://www.youtube.com/watch?v=${chosen.videoId}`,
      coverUrl: resolveCoverUrl(track.coverUrl, chosen.sourceUrl, chosen.videoId)
    };
  }

  function buildStandaloneYouTubeEmbedUrl(videoId, { autoplay = true, startSec = 0 } = {}) {
    const sec = Math.max(0, Math.floor(Number(startSec) || 0));
    const params = new URLSearchParams({
      autoplay: autoplay ? '1' : '0',
      start: String(sec),
      rel: '0',
      playsinline: '1',
      enablejsapi: '1'
    });
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
  }

  function renderStandaloneYouTubePlayer(track, { autoplay = true, startSec = 0 } = {}) {
    const win = widgetStore.widgets.get('widget-cd-player');
    if (!win) return '';
    const slot = win.querySelector('#w95-cd-yt-slot');
    if (!slot) return '';

    const resolved = resolveTrackYouTubeSource(track);
    const vid = resolved.videoId;
    if (!vid) {
      slot.textContent = `YT 매칭 없음: ${track?.title || 'Track'}`;
      return '';
    }

    const embedUrl = buildStandaloneYouTubeEmbedUrl(vid, { autoplay, startSec });
    const prevVid = widgetStore.standaloneYt.videoId;
    const prevStart = widgetStore.standaloneYt.startSec;

    widgetStore.standaloneYt.videoId = vid;
    widgetStore.standaloneYt.title = resolved.title;
    widgetStore.standaloneYt.playing = Boolean(autoplay);
    widgetStore.standaloneYt.startSec = Math.max(0, Math.floor(Number(startSec) || 0));
    widgetStore.standaloneYt.startedAtMs = autoplay ? Date.now() : 0;

    const existingIframe = slot.querySelector('iframe');
    if (
      existingIframe &&
      prevVid === vid &&
      Math.abs(prevStart - widgetStore.standaloneYt.startSec) < 2 &&
      existingIframe.getAttribute('src') &&
      existingIframe.getAttribute('src') !== 'about:blank'
    ) {
      return vid;
    }

    slot.innerHTML = `
      <iframe
        src="${embedUrl}"
        title="${safeEsc(resolved.title)}"
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen>
      </iframe>
    `;
    return vid;
  }

  function getExternalJukeboxMediaBridge() {
    const ytCandidates = [
      window.jukeboxYtPlayer,
      window.jbState?.ytPlayer,
      window.ytPlayer,
      window.jukeboxPlayer,
      window.player
    ].filter(p => p && typeof p.getCurrentTime === 'function');

    if (ytCandidates.length) {
      const yt = ytCandidates[0];
      return {
        type: 'youtube',
        isPlaying: () =>
          typeof yt.getPlayerState === 'function'
            ? yt.getPlayerState() === 1
            : Boolean(window.jbState?.isPlaying),
        getCurrentTime: () => Number(yt.getCurrentTime?.()) || 0,
        getDuration: () => Number(yt.getDuration?.()) || 0,
        play: () => {
          yt.playVideo?.();
          if (window.jbState) window.jbState.isPlaying = true;
        },
        pause: () => {
          yt.pauseVideo?.();
          if (window.jbState) window.jbState.isPlaying = false;
        },
        seekTo: sec => yt.seekTo?.(sec, true)
      };
    }

    const jukeboxWin = document.getElementById('win-jukebox');
    const htmlMedia = jukeboxWin?.querySelector('audio, video') || null;
    if (htmlMedia && htmlMedia.src) {
      return {
        type: 'html5',
        isPlaying: () => !htmlMedia.paused && !htmlMedia.ended,
        getCurrentTime: () => Number(htmlMedia.currentTime) || 0,
        getDuration: () => Number(htmlMedia.duration) || 0,
        play: () => htmlMedia.play?.(),
        pause: () => htmlMedia.pause?.(),
        seekTo: sec => {
          htmlMedia.currentTime = sec;
        }
      };
    }

    return null;
  }

  function emitPlaybackSync(reason = 'state') {
    const curTrack = widgetStore.cdState.tracks[widgetStore.cdState.index] || DEFAULT_TRACKS[0];
    const detail = {
      source: 'win95-widgets',
      reason,
      track: { ...curTrack },
      isPlaying: Boolean(widgetStore.cdState.playing),
      timerSec: Math.max(0, Math.floor(Number(widgetStore.cdState.elapsedSec) || 0)),
      durationSec: Math.max(1, Math.floor(Number(curTrack.durationSec) || 225))
    };
    try {
      window.dispatchEvent(new CustomEvent('widgets:playback', { detail }));
    } catch {}
  }

  function playTrackStandaloneYouTube(track, { autoPlay = true, startSec = 0 } = {}) {
    const resolved = resolveTrackYouTubeSource(track);
    widgetStore.cdState.tracks[widgetStore.cdState.index] = {
      ...(widgetStore.cdState.tracks[widgetStore.cdState.index] || {}),
      ...resolved
    };
    widgetStore.cdState.elapsedSec = Math.max(0, Math.floor(Number(startSec) || 0));
    widgetStore.cdState.playing = Boolean(autoPlay);
    widgetStore.cdState.syncStatus = autoPlay
      ? `단독 YT 재생 중 (${resolved.videoId})`
      : `단독 YT 일시정지 (${resolved.videoId})`;

    renderCdPlayerUI();
    renderStandaloneYouTubePlayer(resolved, {
      autoplay: Boolean(autoPlay),
      startSec: widgetStore.cdState.elapsedSec
    });

    const bridge = getExternalJukeboxMediaBridge();
    if (bridge) {
      try {
        if (autoPlay) bridge.play();
        else bridge.pause();
      } catch {}
    }

    emitPlaybackSync(autoPlay ? 'play' : 'pause');
    return resolved;
  }

  function pauseStandaloneYouTube() {
    widgetStore.cdState.playing = false;
    widgetStore.cdState.syncStatus = '단독 YT 일시정지';
    widgetStore.standaloneYt.playing = false;
    widgetStore.standaloneYt.startSec = widgetStore.cdState.elapsedSec;
    widgetStore.standaloneYt.startedAtMs = 0;

    const win = widgetStore.widgets.get('widget-cd-player');
    const slot = win?.querySelector('#w95-cd-yt-slot');
    const iframe = slot?.querySelector('iframe');
    if (iframe) {
      iframe.setAttribute('src', 'about:blank');
    }

    const bridge = getExternalJukeboxMediaBridge();
    if (bridge) {
      try { bridge.pause(); } catch {}
    }

    renderCdPlayerUI();
    emitPlaybackSync('pause');
  }

  function bindPlaybackSyncEvents() {
    if (window.__win95PlaybackSyncBound) return;
    window.__win95PlaybackSyncBound = true;

    window.addEventListener('jukebox:sync', e => {
      const detail = e?.detail || {};
      if (detail.source === 'win95-widgets') return;

      if (detail.type === 'playlist') {
        syncTracksFromArchive();
        renderCdPlayerUI();
        renderMoodMusicUI();
        return;
      }

      if (detail.track && detail.track.title) {
        syncTracksFromArchive();
        const resolved = resolveTrackYouTubeSource(detail.track);
        const foundIdx = widgetStore.cdState.tracks.findIndex(
          t =>
            t.title.toLowerCase() === String(resolved.title).toLowerCase() &&
            t.creator.toLowerCase() === String(resolved.creator || '').toLowerCase()
        );
        if (foundIdx >= 0) {
          widgetStore.cdState.tracks[foundIdx] = {
            ...widgetStore.cdState.tracks[foundIdx],
            ...resolved
          };
          widgetStore.cdState.index = foundIdx;
        } else {
          widgetStore.cdState.tracks.unshift(resolved);
          widgetStore.cdState.index = 0;
        }
      }

      if (typeof detail.isPlaying === 'boolean') {
        widgetStore.cdState.playing = detail.isPlaying;
      }
      if (typeof detail.timerSec === 'number') {
        widgetStore.cdState.elapsedSec = Math.max(0, Math.floor(detail.timerSec));
      }

      widgetStore.cdState.syncStatus = widgetStore.cdState.playing
        ? '주크박스 상태 동기화 (재생 중)'
        : '주크박스 상태 동기화 (정지/대기)';
      renderCdPlayerUI();
    });

    window.addEventListener('window:closed', e => {
      const closedId = e?.detail?.id;
      if (closedId === 'win-jukebox') {
        const curTrack = widgetStore.cdState.tracks[widgetStore.cdState.index];
        if (widgetStore.cdState.playing && curTrack) {
          playTrackStandaloneYouTube(curTrack, {
            autoPlay: true,
            startSec: widgetStore.cdState.elapsedSec
          });
        } else {
          widgetStore.cdState.syncStatus = '단독 YT 준비됨';
          renderCdPlayerUI();
        }
      }
    });
  }

  // ------------------------------------------------------------
  // 2. CD Player 위젯 (주크박스 독립 유튜브 재생 + 상태 동기화)
  // ------------------------------------------------------------
  function syncTracksFromArchive() {
    const merged = [];
    const seen = new Set();

    const pushTrack = (raw, fallbackIdx = 0) => {
      if (!raw || !raw.title) return;
      const title = String(raw.title).trim();
      const creator = String(raw.creator || raw.artist || 'Unknown Artist').trim();
      const sourceUrl = String(raw.sourceUrl || raw.url || raw.youtubeUrl || '').trim();
      const videoId = extractYouTubeVideoId(raw.videoId || sourceUrl);
      const dedupKey = `${title.toLowerCase()}|${creator.toLowerCase()}`;
      if (seen.has(dedupKey)) return;
      seen.add(dedupKey);

      merged.push({
        id: raw.id || `trk-${fallbackIdx}-${Date.now()}`,
        title,
        creator,
        genre: String(raw.genre || '음악'),
        rating: Number(raw.rating) || 4,
        review: String(raw.review || ''),
        coverUrl: resolveCoverUrl(raw.coverUrl, sourceUrl, videoId),
        durationSec: Number(raw.durationSec) || 225,
        videoId,
        sourceUrl
      });
    };

    if (Array.isArray(window.jukeboxPlaylist)) {
      window.jukeboxPlaylist.forEach((it, idx) => pushTrack(it, idx));
    }

    if (Array.isArray(window.archiveItems)) {
      window.archiveItems
        .filter(
          it =>
            it &&
            it.title &&
            (it.category === '음악' ||
              String(it.category || '').includes('음악') ||
              Boolean(extractYouTubeVideoId(it.sourceUrl)))
        )
        .forEach((it, idx) => pushTrack(it, idx + 100));
    }

    if (!merged.length) {
      DEFAULT_TRACKS.forEach((it, idx) => pushTrack(it, idx + 500));
    }

    const currentTrack = widgetStore.cdState.tracks[widgetStore.cdState.index];
    widgetStore.cdState.tracks = merged;
    if (currentTrack) {
      const nextIdx = merged.findIndex(
        t => t.title === currentTrack.title && t.creator === currentTrack.creator
      );
      widgetStore.cdState.index = nextIdx >= 0 ? nextIdx : 0;
    } else if (widgetStore.cdState.index >= merged.length) {
      widgetStore.cdState.index = 0;
    }
  }

  function loadAndPlayTrackInCd(track, autoPlay = true) {
    if (!track) return;
    openCdPlayerWidget();
    syncTracksFromArchive();

    const sourceUrl = String(track.sourceUrl || '').trim();
    const videoId = extractYouTubeVideoId(track.videoId || sourceUrl);
    const normalized = {
      id: track.id || `mood-${Date.now()}`,
      title: String(track.title),
      creator: String(track.creator || 'Unknown Artist'),
      genre: String(track.genre || '음악'),
      rating: Number(track.rating) || 4,
      review: String(track.review || ''),
      coverUrl: resolveCoverUrl(track.coverUrl, sourceUrl, videoId),
      durationSec: Number(track.durationSec) || 225,
      videoId,
      sourceUrl
    };

    const existingIdx = widgetStore.cdState.tracks.findIndex(
      t =>
        String(t.id) === String(normalized.id) ||
        (t.title.toLowerCase() === normalized.title.toLowerCase() &&
          t.creator.toLowerCase() === normalized.creator.toLowerCase())
    );

    if (existingIdx >= 0) {
      widgetStore.cdState.tracks[existingIdx] = {
        ...widgetStore.cdState.tracks[existingIdx],
        ...normalized
      };
      widgetStore.cdState.index = existingIdx;
    } else {
      widgetStore.cdState.tracks.unshift(normalized);
      widgetStore.cdState.index = 0;
    }

    playTrackStandaloneYouTube(normalized, {
      autoPlay: Boolean(autoPlay),
      startSec: 0
    });
  }

  function renderCdPlayerUI() {
    const win = widgetStore.widgets.get('widget-cd-player');
    if (!win) return;
    const { tracks, index, playing, elapsedSec, syncStatus } = widgetStore.cdState;
    const track = tracks[index] || DEFAULT_TRACKS[0];
    const ratio =
      track.durationSec > 0 ? Math.min(1, Math.max(0, elapsedSec / track.durationSec)) : 0;

    const artEl = win.querySelector('#w95-cd-art');
    const artistEl = win.querySelector('#w95-cd-artist');
    const titleEl = win.querySelector('#w95-cd-title');
    const syncEl = win.querySelector('#w95-cd-sync-tag');
    const curEl = win.querySelector('#w95-cd-cur');
    const durEl = win.querySelector('#w95-cd-dur');
    const fillEl = win.querySelector('#w95-cd-fill');
    const thumbEl = win.querySelector('#w95-cd-thumb');
    const playBtn = win.querySelector('#w95-cd-play');
    const slotEl = win.querySelector('#w95-cd-yt-slot');

    if (artEl) {
      const targetArt = resolveCoverUrl(track.coverUrl, track.sourceUrl, track.videoId);
      if (artEl.dataset.curSrc !== targetArt) {
        artEl.dataset.curSrc = targetArt;
        artEl.src = targetArt;
        artEl.onerror = () => {
          artEl.onerror = null;
          artEl.src = FALLBACK_ALBUM_ART;
        };
      }
    }
    if (artistEl) artistEl.textContent = track.creator;
    if (titleEl) titleEl.textContent = `[${index + 1}/${tracks.length}] ${track.title}`;
    if (syncEl) syncEl.textContent = syncStatus;
    if (curEl) curEl.textContent = formatMMSS(elapsedSec);
    if (durEl) durEl.textContent = formatMMSS(track.durationSec);
    if (fillEl) fillEl.style.width = `${(ratio * 100).toFixed(1)}%`;
    if (thumbEl) thumbEl.style.left = `${(ratio * 100).toFixed(1)}%`;
    if (playBtn) {
      playBtn.textContent = playing ? '❚❚' : '▶';
      playBtn.classList.toggle('pressed', playing);
    }
    if (slotEl && !playing && !slotEl.querySelector('iframe')) {
      const preview = resolveTrackYouTubeSource(track);
      slotEl.textContent = preview.videoId
        ? `YT READY: ${preview.videoId} (▶ 눌러 재생)`
        : 'YT 음원 준비됨';
    }
  }

  function startCdTick() {
    if (widgetStore.cdTimer) clearInterval(widgetStore.cdTimer);
    widgetStore.cdTimer = setInterval(() => {
      const bridge = getExternalJukeboxMediaBridge();
      const curTrack =
        widgetStore.cdState.tracks[widgetStore.cdState.index] || DEFAULT_TRACKS[0];

      if (bridge && bridge.isPlaying()) {
        const realDur = bridge.getDuration();
        const realCur = bridge.getCurrentTime();
        if (realDur > 0) curTrack.durationSec = Math.floor(realDur);
        if (realCur >= 0) widgetStore.cdState.elapsedSec = Math.floor(realCur);
        widgetStore.cdState.playing = true;
        widgetStore.cdState.syncStatus = '주크박스 실시간 동기화 중';
        renderCdPlayerUI();
        return;
      }

      if (!widgetStore.cdState.playing) return;
      widgetStore.cdState.elapsedSec += 1;
      if (widgetStore.cdState.elapsedSec >= curTrack.durationSec) {
        const len = widgetStore.cdState.tracks.length || 1;
        widgetStore.cdState.index = (widgetStore.cdState.index + 1) % len;
        playTrackStandaloneYouTube(widgetStore.cdState.tracks[widgetStore.cdState.index], {
          autoPlay: true,
          startSec: 0
        });
        return;
      }
      renderCdPlayerUI();
    }, 1000);
  }

  function openCdPlayerWidget() {
    bindPlaybackSyncEvents();
    syncTracksFromArchive();
    const cdIcon = `
      <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <circle cx="8" cy="8" r="6" fill="#e0e0e0" stroke="#111111" stroke-width="1.5"/>
        <circle cx="8" cy="8" r="2" fill="#48dbfb" stroke="#111111" stroke-width="1"/>
      </svg>`;

    const el = createWidgetShell({
      id: 'widget-cd-player',
      title: 'CD Player (Standalone YT + Sync)',
      iconSvg: cdIcon,
      width: 288,
      defaultLeft: 120,
      defaultTop: 72,
      defaultDesktopPinned: false,
      bodyHtml: `
        <div class="w95-cd-top">
          <img id="w95-cd-art" class="w95-cd-art" src="${FALLBACK_ALBUM_ART}" alt="Album Cover" />
          <div class="w95-cd-meta">
            <div id="w95-cd-artist" class="w95-cd-artist">-</div>
            <div id="w95-cd-title" class="w95-cd-track">-</div>
            <div id="w95-cd-sync-tag" class="w95-cd-sync-tag">단독 YT 준비됨</div>
          </div>
        </div>
        <div id="w95-cd-yt-slot" class="w95-cd-yt-slot">YT 음원 준비됨</div>
        <div class="w95-cd-time-row">
          <span id="w95-cd-cur">00:00</span>
          <div id="w95-cd-bar" class="w95-cd-track-bar" title="클릭하여 위치 이동">
            <div id="w95-cd-fill" class="w95-cd-fill"></div>
            <div id="w95-cd-thumb" class="w95-cd-thumb"></div>
          </div>
          <span id="w95-cd-dur">00:00</span>
        </div>
        <div class="w95-cd-controls">
          <button type="button" id="w95-cd-play" class="w95-cd-btn" title="재생/일시정지">▶</button>
          <button type="button" id="w95-cd-prev" class="w95-cd-btn" title="이전 곡">|◀</button>
          <button type="button" id="w95-cd-next" class="w95-cd-btn" title="다음 곡">▶|</button>
          <button type="button" id="w95-cd-open-jb" class="w95-cd-btn" title="주크박스 95 열기">JB</button>
        </div>
      `
    });

    if (!el.dataset.cdBound) {
      el.dataset.cdBound = 'true';
      startCdTick();

      el.querySelector('#w95-cd-play')?.addEventListener('click', () => {
        beep('click');
        const curTrack =
          widgetStore.cdState.tracks[widgetStore.cdState.index] || DEFAULT_TRACKS[0];
        if (!widgetStore.cdState.playing) {
          playTrackStandaloneYouTube(curTrack, {
            autoPlay: true,
            startSec: widgetStore.cdState.elapsedSec
          });
        } else {
          pauseStandaloneYouTube();
        }
      });

      el.querySelector('#w95-cd-prev')?.addEventListener('click', () => {
        beep('click');
        const len = widgetStore.cdState.tracks.length || 1;
        widgetStore.cdState.index = (widgetStore.cdState.index - 1 + len) % len;
        playTrackStandaloneYouTube(widgetStore.cdState.tracks[widgetStore.cdState.index], {
          autoPlay: true,
          startSec: 0
        });
      });

      el.querySelector('#w95-cd-next')?.addEventListener('click', () => {
        beep('click');
        const len = widgetStore.cdState.tracks.length || 1;
        widgetStore.cdState.index = (widgetStore.cdState.index + 1) % len;
        playTrackStandaloneYouTube(widgetStore.cdState.tracks[widgetStore.cdState.index], {
          autoPlay: true,
          startSec: 0
        });
      });

      el.querySelector('#w95-cd-open-jb')?.addEventListener('click', () => {
        beep('open');
        if (typeof window.openWindow === 'function') {
          window.openWindow('win-jukebox');
        }
        emitPlaybackSync('open-jukebox');
      });

      el.querySelector('#w95-cd-bar')?.addEventListener('click', e => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const curTrack =
          widgetStore.cdState.tracks[widgetStore.cdState.index] || DEFAULT_TRACKS[0];
        const nextSec = Math.floor(ratio * curTrack.durationSec);
        beep('click');
        if (widgetStore.cdState.playing) {
          playTrackStandaloneYouTube(curTrack, {
            autoPlay: true,
            startSec: nextSec
          });
        } else {
          widgetStore.cdState.elapsedSec = nextSec;
          renderCdPlayerUI();
          emitPlaybackSync('seek');
        }
      });
    }

    renderCdPlayerUI();
  }

  // ------------------------------------------------------------
  // 3. 로컬 AI 기분별 음악 추천 엔진 & 위젯 + '회색소음' 다중 팝업
  // ------------------------------------------------------------
  function pickRandomGrayNoiseItem() {
    const pool = GRAY_NOISE_POOL;
    const candidates =
      pool.length > 1
        ? pool.filter(it => it.id !== widgetStore.grayNoise.lastId)
        : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
    widgetStore.grayNoise.lastId = chosen.id;
    widgetStore.grayNoise.current = chosen;
    return chosen;
  }

  function buildGrayNoiseEmbedUrl(videoId) {
    const params = new URLSearchParams({
      autoplay: '1',
      rel: '0',
      playsinline: '1',
      vq: 'large'
    });
    return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
  }

  function openGrayNoiseEasterEgg(spawnNew = false) {
    beep('open');
    const item = pickRandomGrayNoiseItem();
    const vid = extractYouTubeVideoId(item.sourceUrl || item.videoId) || 'vvbGUFe18ig';
    const embedUrl = buildGrayNoiseEmbedUrl(vid);

    const winWidth = 320;
    const estWinHeight = 236;
    const isExtraWindow = Boolean(spawnNew);
    const seqNum = isExtraWindow ? ++widgetStore.grayNoise.spawnSeq : 0;
    const widgetId = isExtraWindow
      ? `widget-gray-noise-popup-${seqNum}`
      : 'widget-gray-noise-popup';

    const pos = isExtraWindow
      ? getSafeRandomWidgetPos(winWidth, estWinHeight)
      : clampWidgetPos(
          Math.min(Math.max(24, (window.innerWidth || 1024) - 348), 460),
          110,
          winWidth,
          estWinHeight
        );

    const noiseIcon = `
      <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="2" y="2" width="12" height="12" fill="#808080" stroke="#111111" stroke-width="1.5"/>
        <path fill="#ffd83b" d="M5 5h6v2H8v4H6V7H5V5z"/>
      </svg>`;

    const titleText = isExtraWindow
      ? `GRAY NOISE #${seqNum} — ${item.tag}`
      : `GRAY NOISE — ${item.tag}`;

    const el = createWidgetShell({
      id: widgetId,
      title: titleText,
      iconSvg: noiseIcon,
      width: winWidth,
      defaultLeft: pos.left,
      defaultTop: pos.top,
      persistPosition: !isExtraWindow,
      destroyOnClose: isExtraWindow,
      bodyHtml: `
        <div style="background:#19191f;color:#d0d0d0;border:2px solid #111;padding:6px 8px;margin-bottom:8px;font-family:'Consolas',monospace;font-size:0.74rem;display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span class="w95-gn-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:900;color:#ffd83b;">${safeEsc(item.title)}</span>
          <span style="font-size:0.65rem;background:#333;padding:1px 5px;border:1px solid #777;flex-shrink:0;">${isExtraWindow ? `LAYER ${seqNum}` : 'BONUS'}</span>
        </div>
        <div class="w95-gn-frame" style="width:100%;aspect-ratio:16/9;background:#000;border:2px solid #111;overflow:hidden;margin-bottom:8px;">
          <iframe
            src="${embedUrl}"
            title="${safeEsc(item.title)}"
            style="width:100%;height:100%;border:0;display:block;"
            allow="autoplay; encrypted-media; picture-in-picture"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen>
          </iframe>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <button type="button" class="w95-mini-btn gray-noise w95-gn-reroll" style="flex:1;">다른 소음 랜덤 재생</button>
          <a class="w95-mini-btn w95-gn-ext" href="${safeEsc(item.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;font-size:0.72rem;display:inline-flex;align-items:center;">YT 창</a>
        </div>
      `
    });

    if (!isExtraWindow) {
      const titleBarSpan = el.querySelector('.w95-w-title-left span');
      if (titleBarSpan) titleBarSpan.textContent = titleText;

      const titleEl = el.querySelector('.w95-gn-title');
      if (titleEl) titleEl.textContent = item.title;

      const extEl = el.querySelector('.w95-gn-ext');
      if (extEl) extEl.setAttribute('href', item.sourceUrl);

      const frameEl = el.querySelector('.w95-gn-frame');
      if (frameEl) {
        frameEl.innerHTML = `
          <iframe
            src="${embedUrl}"
            title="${safeEsc(item.title)}"
            style="width:100%;height:100%;border:0;display:block;"
            allow="autoplay; encrypted-media; picture-in-picture"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen>
          </iframe>
        `;
      }
    }

    if (!el.dataset.gnBound) {
      el.dataset.gnBound = 'true';
      el.querySelector('.w95-gn-reroll')?.addEventListener('click', () => {
        openGrayNoiseEasterEgg(true);
      });
    }
  }

  function buildCandidateMusicPool(moodKey) {
    const profile = MOOD_PROFILES[moodKey] || MOOD_PROFILES.happy;
    const pool = [];

    if (Array.isArray(window.archiveItems)) {
      window.archiveItems
        .filter(
          it =>
            it &&
            it.title &&
            (it.category === '음악' ||
              String(it.category || '').includes('음악') ||
              Boolean(extractYouTubeVideoId(it.sourceUrl)))
        )
        .forEach((it, idx) => {
          const sourceUrl = String(it.sourceUrl || '').trim();
          const videoId = extractYouTubeVideoId(it.videoId || sourceUrl);
          pool.push({
            id: it.id || `arc-m-${idx}`,
            title: String(it.title),
            creator: String(it.creator || 'Unknown Artist'),
            genre: String(it.genre || '음악'),
            rating: Number(it.rating) || 4,
            review: String(it.review || ''),
            coverUrl: resolveCoverUrl(it.coverUrl, sourceUrl, videoId),
            durationSec: Number(it.durationSec) || 225,
            videoId,
            sourceUrl,
            fromArchive: true
          });
        });
    }

    (profile.fallbackTracks || []).forEach(ft => {
      const dup = pool.some(p => p.title.toLowerCase() === ft.title.toLowerCase());
      if (!dup) pool.push({ ...ft, fromArchive: false });
    });

    return pool;
  }

  function recommendMusicLocally(moodKey, customNote = '') {
    const profile = MOOD_PROFILES[moodKey] || MOOD_PROFILES.happy;
    const nowHour = new Date().getHours();
    const customTokens = String(customNote || '')
      .toLowerCase()
      .split(/[\s,./!?;:]+/)
      .map(t => t.trim())
      .filter(t => t.length >= 2);

    const pool = buildCandidateMusicPool(moodKey);
    const scored = pool.map(item => {
      const corpus = `${item.title} ${item.creator} ${item.genre} ${item.review}`.toLowerCase();
      const genreLower = String(item.genre || '').toLowerCase();
      let score = 0;
      const reasons = [];

      profile.keywords.forEach(kw => {
        if (corpus.includes(kw.word.toLowerCase())) {
          score += kw.weight;
          if (reasons.length < 2) reasons.push(`키워드 '${kw.word}'`);
        }
      });

      if (profile.genres.some(g => genreLower.includes(g.toLowerCase()))) {
        score += 3.0;
        reasons.push(`장르 '${item.genre}'`);
      }

      customTokens.forEach(tok => {
        if (corpus.includes(tok)) {
          score += 4.0;
          reasons.push(`입력어 '${tok}'`);
        }
      });

      const ratingNum = Number(item.rating) || 3;
      score += (ratingNum - 3) * 0.8;
      if (item.fromArchive) score += 1.2;
      if (item.sourceUrl || item.videoId) score += 1.0;

      score += profile.daytimeBonus(nowHour);

      const uniqueKey = `${item.id}|${item.title}`;
      if (uniqueKey === widgetStore.moodState.lastPickedKey) {
        score -= 8.0;
      }
      score += Math.random() * 1.6;

      return {
        item,
        score,
        reasonText:
          reasons.length > 0
            ? `${profile.label} · ${reasons.join(', ')} 매칭 (${ratingNum}★)`
            : `${profile.label} · ${nowHour}시 시간대 & 평점(${ratingNum}★) 기반 추천`
      };
    });

    scored.sort((a, b) => b.score - a.score);
    const top = scored[0] || {
      item: DEFAULT_TRACKS[0],
      reasonText: `${profile.label} 기본 추천 트랙`
    };

    const resolvedTop = resolveTrackYouTubeSource(top.item);
    widgetStore.moodState.lastPickedKey = `${top.item.id}|${top.item.title}`;
    widgetStore.moodState.currentRec = {
      ...resolvedTop,
      moodKey: profile.key,
      moodLabel: profile.label,
      score: Number(top.score.toFixed(1)),
      reasonText: top.reasonText
    };
    return widgetStore.moodState.currentRec;
  }

  function renderMoodMusicUI() {
    const win = widgetStore.widgets.get('widget-mood-music');
    if (!win) return;

    const rec =
      widgetStore.moodState.currentRec ||
      recommendMusicLocally(widgetStore.moodState.moodKey, widgetStore.moodState.customNote);

    win.querySelectorAll('[data-mood-pick]').forEach(btn => {
      const k = btn.dataset.moodPick;
      const prof = MOOD_PROFILES[k];
      btn.classList.toggle('active', k === widgetStore.moodState.moodKey);
      btn.classList.remove('sky', 'green', 'pink');
      if (prof && prof.accentBtn && prof.accentBtn !== 'yellow') {
        btn.classList.add(prof.accentBtn);
      }
    });

    const artEl = win.querySelector('#w95-mood-art');
    const titleEl = win.querySelector('#w95-mood-title');
    const artistEl = win.querySelector('#w95-mood-artist');
    const reasonEl = win.querySelector('#w95-mood-reason');

    if (artEl) {
      artEl.src = resolveCoverUrl(rec.coverUrl, rec.sourceUrl, rec.videoId);
      artEl.onerror = () => {
        artEl.onerror = null;
        artEl.src = FALLBACK_ALBUM_ART;
      };
    }
    if (titleEl) titleEl.textContent = rec.title;
    if (artistEl) artistEl.textContent = `${rec.creator} · ${rec.genre || '음악'}`;
    if (reasonEl) {
      const ytFlag = rec.videoId ? `YT ${rec.videoId} 단독재생` : 'YT 자동매칭';
      reasonEl.textContent = `AI 매칭: ${rec.reasonText} [${ytFlag}]`;
    }
  }

  function openMoodMusicWidget(initialMoodKey) {
    if (initialMoodKey && MOOD_PROFILES[initialMoodKey]) {
      widgetStore.moodState.moodKey = initialMoodKey;
    }

    const moodIcon = `
      <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="2" y="2" width="12" height="12" fill="#ffd83b" stroke="#111111" stroke-width="1.5"/>
        <circle cx="6" cy="6.5" r="1.2" fill="#111111"/>
        <circle cx="10" cy="6.5" r="1.2" fill="#111111"/>
        <path d="M5 10q3 2.5 6 0" fill="none" stroke="#111111" stroke-width="1.4"/>
      </svg>`;

    const el = createWidgetShell({
      id: 'widget-mood-music',
      title: 'Mood Music AI',
      iconSvg: moodIcon,
      width: 288,
      defaultLeft: 120,
      defaultTop: 310,
      defaultDesktopPinned: false,
      bodyHtml: `
        <div class="w95-mood-chips">
          <button type="button" class="w95-mini-btn" data-mood-pick="happy">기쁨 · 설렘</button>
          <button type="button" class="w95-mini-btn" data-mood-pick="sad">센치 · 위로</button>
          <button type="button" class="w95-mini-btn" data-mood-pick="burnout">번아웃 · 휴식</button>
          <button type="button" class="w95-mini-btn" data-mood-pick="stress">집중 · 환기</button>
        </div>
        <input
          type="text"
          id="w95-mood-note"
          class="w95-mood-input"
          placeholder="상황·키워드 추가 (예: 비, 공부, 새벽, 인디)..."
          value="${safeEsc(widgetStore.moodState.customNote)}"
        />
        <div class="w95-mood-card">
          <div style="display:flex;gap:8px;align-items:center;">
            <img id="w95-mood-art" class="w95-cd-art" style="width:52px;height:52px;" src="${FALLBACK_ALBUM_ART}" alt="Recommended Cover" />
            <div style="min-width:0;flex:1;">
              <div id="w95-mood-title" style="font-size:0.86rem;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">-</div>
              <div id="w95-mood-artist" style="font-size:0.75rem;font-weight:700;color:#4a4a4a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">-</div>
            </div>
          </div>
          <div id="w95-mood-reason" class="w95-mood-reason">AI 분석 대기 중...</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1.25fr;gap:6px;margin-bottom:6px;">
          <button type="button" class="w95-mini-btn" id="w95-mood-reroll">다른 곡 추천</button>
          <button type="button" class="w95-mini-btn active" id="w95-mood-play">▶ 유튜브 재생</button>
        </div>
        <button type="button" class="w95-mini-btn gray-noise" id="w95-mood-gray-noise" style="width:100%;" title="그라인더·톱·망치질 랜덤 소음 팝업">회색소음</button>
      `
    });

    if (!el.dataset.moodBound) {
      el.dataset.moodBound = 'true';

      el.querySelectorAll('[data-mood-pick]').forEach(btn => {
        btn.addEventListener('click', () => {
          beep('click');
          widgetStore.moodState.moodKey = btn.dataset.moodPick;
          recommendMusicLocally(widgetStore.moodState.moodKey, widgetStore.moodState.customNote);
          renderMoodMusicUI();
        });
      });

      el.querySelector('#w95-mood-note')?.addEventListener('input', e => {
        widgetStore.moodState.customNote = e.target.value;
      });

      el.querySelector('#w95-mood-note')?.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          beep('click');
          recommendMusicLocally(widgetStore.moodState.moodKey, widgetStore.moodState.customNote);
          renderMoodMusicUI();
        }
      });

      el.querySelector('#w95-mood-reroll')?.addEventListener('click', () => {
        beep('click');
        recommendMusicLocally(widgetStore.moodState.moodKey, widgetStore.moodState.customNote);
        renderMoodMusicUI();
      });

      el.querySelector('#w95-mood-play')?.addEventListener('click', () => {
        beep('open');
        const rec =
          widgetStore.moodState.currentRec ||
          recommendMusicLocally(widgetStore.moodState.moodKey, widgetStore.moodState.customNote);
        loadAndPlayTrackInCd(rec, true);
      });

      el.querySelector('#w95-mood-gray-noise')?.addEventListener('click', () => {
        openGrayNoiseEasterEgg(false);
      });
    }

    recommendMusicLocally(widgetStore.moodState.moodKey, widgetStore.moodState.customNote);
    renderMoodMusicUI();
  }

  // ------------------------------------------------------------
  // 4. 바탕화면 시계(Clock 95 — 아날로그 문자판 & 디지털 LCD) 위젯
  // ------------------------------------------------------------
  function buildAnalogClockSvg(now) {
    const sec = now.getSeconds();
    const min = now.getMinutes() + sec / 60;
    const hr = (now.getHours() % 12) + min / 60;

    const secAngle = sec * 6;
    const minAngle = min * 6;
    const hrAngle = hr * 30;

    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const ang = i * 30;
      const isMajor = i % 3 === 0;
      ticks += `<rect x="${isMajor ? 58.5 : 59.2}" y="8" width="${isMajor ? 3 : 1.6}" height="${
        isMajor ? 8 : 5
      }" fill="${isMajor ? '#000080' : '#444444'}" transform="rotate(${ang} 60 60)" />`;
    }

    return `
      <svg width="118" height="118" viewBox="0 0 120 120" shape-rendering="geometricPrecision" aria-label="아날로그 시계">
        <circle cx="60" cy="60" r="56" fill="#ffffff" stroke="#111111" stroke-width="2.5"/>
        <circle cx="60" cy="60" r="52" fill="none" stroke="#808080" stroke-width="1"/>
        ${ticks}
        <text x="60" y="26" text-anchor="middle" font-family="Consolas, monospace" font-size="10" font-weight="900" fill="#111111">12</text>
        <text x="98" y="64" text-anchor="middle" font-family="Consolas, monospace" font-size="10" font-weight="900" fill="#111111">3</text>
        <text x="60" y="102" text-anchor="middle" font-family="Consolas, monospace" font-size="10" font-weight="900" fill="#111111">6</text>
        <text x="22" y="64" text-anchor="middle" font-family="Consolas, monospace" font-size="10" font-weight="900" fill="#111111">9</text>
        <!-- 시침 -->
        <line x1="60" y1="64" x2="60" y2="33" stroke="#111111" stroke-width="4" stroke-linecap="square" transform="rotate(${hrAngle} 60 60)"/>
        <!-- 분침 -->
        <line x1="60" y1="66" x2="60" y2="21" stroke="#000080" stroke-width="2.6" stroke-linecap="square" transform="rotate(${minAngle} 60 60)"/>
        <!-- 초침 -->
        <line x1="60" y1="70" x2="60" y2="16" stroke="#d63031" stroke-width="1.4" transform="rotate(${secAngle} 60 60)"/>
        <circle cx="60" cy="60" r="3.5" fill="#ffd83b" stroke="#111111" stroke-width="1.5"/>
      </svg>
    `;
  }

  function renderClockWidgetUI() {
    const win = widgetStore.widgets.get('widget-clock');
    if (!win || win.classList.contains('hidden')) return;

    const now = new Date();
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    const h24 = now.getHours();
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const timeStr = now.toTimeString().slice(0, 8);
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(
      now.getDate()
    ).padStart(2, '0')} (${days[now.getDay()]})`;

    const mode = widgetStore.clockState.mode;
    win.querySelector('#w95-clock-mode-analog')?.classList.toggle('active', mode === 'analog');
    win.querySelector('#w95-clock-mode-digital')?.classList.toggle('active', mode === 'digital');

    const slot = win.querySelector('#w95-clock-display-slot');
    if (!slot) return;

    if (mode === 'analog') {
      slot.innerHTML = `
        <div class="w95-clock-analog-wrap">
          ${buildAnalogClockSvg(now)}
          <div style="font-family:'Consolas',monospace;font-size:0.74rem;font-weight:900;color:#111111;background:#ffffff;border:1px solid #808080;padding:2px 8px;">
            ${ampm} ${timeStr} · ${dateStr}
          </div>
        </div>
      `;
    } else {
      slot.innerHTML = `
        <div class="w95-clock-lcd">
          <div style="font-size:0.68rem;color:#00ff66;margin-bottom:2px;">${ampm} · KOREA STANDARD TIME</div>
          <div class="w95-clock-main">${timeStr}</div>
          <div class="w95-clock-sub">${dateStr}</div>
        </div>
      `;
    }
  }

  function openClockWidget() {
    const anchor = getRightDesktopAnchor(232, 48);
    const clockIcon = `
      <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <circle cx="8" cy="8" r="6" fill="#ffffff" stroke="#111111" stroke-width="1.5"/>
        <path fill="#000080" d="M7 4h2v5H7V4zm2 4h3v1H9V8z"/>
      </svg>`;

    const el = createWidgetShell({
      id: 'widget-clock',
      title: 'Clock 95 (시계)',
      iconSvg: clockIcon,
      width: 232,
      defaultLeft: anchor.left,
      defaultTop: anchor.top,
      defaultDesktopPinned: true,
      bodyHtml: `
        <div class="w95-clock-topbar">
          <span style="font-family:'Consolas',monospace;font-size:0.7rem;font-weight:900;color:#222;">CLOCK.EXE</span>
          <div style="display:flex;gap:3px;">
            <button type="button" class="w95-cal-nav-btn" id="w95-clock-mode-analog">아날로그</button>
            <button type="button" class="w95-cal-nav-btn" id="w95-clock-mode-digital">디지털</button>
          </div>
        </div>
        <div id="w95-clock-display-slot"></div>
      `
    });

    if (!el.dataset.clockBound) {
      el.dataset.clockBound = 'true';
      el.querySelector('#w95-clock-mode-analog')?.addEventListener('click', () => {
        beep('click');
        widgetStore.clockState.mode = 'analog';
        saveWidgetPrefs({ clockMode: 'analog' });
        renderClockWidgetUI();
      });
      el.querySelector('#w95-clock-mode-digital')?.addEventListener('click', () => {
        beep('click');
        widgetStore.clockState.mode = 'digital';
        saveWidgetPrefs({ clockMode: 'digital' });
        renderClockWidgetUI();
      });
    }

    renderClockWidgetUI();
    if (!widgetStore.clockTimer) {
      widgetStore.clockTimer = setInterval(renderClockWidgetUI, 1000);
    }
  }

  // ------------------------------------------------------------
  // 5. 옛날 스타일 캘린더(Calendar 95 — 1995 벽걸이 일력 & 만년월력) 위젯
  // ------------------------------------------------------------
  function getArchiveLogsForDate(year, monthZeroBased, day) {
    const ymDay = `${year}-${String(monthZeroBased + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (!Array.isArray(window.archiveItems)) return [];
    return window.archiveItems.filter(it => it && String(it.watchDate || '').startsWith(ymDay));
  }

  function stepSelectedCalendarDay(deltaDays) {
    const { year, month, selectedDay } = widgetStore.calState;
    const d = new Date(year, month, (selectedDay || 1) + deltaDays);
    widgetStore.calState.year = d.getFullYear();
    widgetStore.calState.month = d.getMonth();
    widgetStore.calState.selectedDay = d.getDate();
    renderCalendarUI();
  }

  function renderCalendarUI() {
    const win = widgetStore.widgets.get('widget-calendar');
    if (!win) return;

    const { year, month, selectedDay, viewMode } = widgetStore.calState;
    const now = new Date();
    const isSameYearMonth = now.getFullYear() === year && now.getMonth() === month;
    const todayDate = now.getDate();
    const safeDay = Math.min(
      selectedDay || 1,
      new Date(year, month + 1, 0).getDate()
    );
    widgetStore.calState.selectedDay = safeDay;

    win.querySelector('#w95-cal-view-daily')?.classList.toggle('active', viewMode === 'daily');
    win.querySelector('#w95-cal-view-monthly')?.classList.toggle('active', viewMode === 'monthly');

    const titleEl = win.querySelector('#w95-cal-ym');
    const stageEl = win.querySelector('#w95-cal-stage');
    const infoEl = win.querySelector('#w95-cal-selected');
    const logBoxEl = win.querySelector('#w95-cal-log-box');

    const selDateObj = new Date(year, month, safeDay);
    const dowIdx = selDateObj.getDay();
    const dayNames = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    const hanjaDays = ['日', '月', '火', '水', '木', '金', '土'];
    const mmdd = `${String(month + 1).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
    const solarEvent = RETRO_SOLAR_EVENTS[mmdd] || '';
    const logsOnDay = getArchiveLogsForDate(year, month, safeDay);

    if (titleEl) {
      titleEl.textContent = viewMode === 'daily'
        ? `${year}년 ${month + 1}월 일력`
        : `${year}.${String(month + 1).padStart(2, '0')}`;
    }

    if (stageEl) {
      if (viewMode === 'daily') {
        const dowClass = dowIdx === 0 || solarEvent ? 'sun' : dowIdx === 6 ? 'sat' : '';
        const mottoIdx = (year + month * 31 + safeDay) % RETRO_DAILY_MOTTOES.length;
        const motto = RETRO_DAILY_MOTTOES[mottoIdx];
        stageEl.innerHTML = `
          <div class="w95-daily-sheet">
            <div class="w95-daily-binding">
              <span class="w95-daily-hole"></span>
              <span class="w95-daily-hole"></span>
              <span class="w95-daily-hole"></span>
            </div>
            <div class="w95-daily-top-meta">
              <span>${year}年 ${String(month + 1).padStart(2, '0')}月</span>
              <span>${isSameYearMonth && safeDay === todayDate ? '[오늘]' : `${month + 1}/${safeDay}`}</span>
            </div>
            <div class="w95-daily-num ${dowClass}">${safeDay}</div>
            <div class="w95-daily-dow-bar ${dowClass}">
              ${dayNames[dowIdx]} (${hanjaDays[dowIdx]})
            </div>
            ${
              solarEvent
                ? `<div class="w95-daily-event-tag">★ ${safeEsc(solarEvent)}</div>`
                : ''
            }
            <div class="w95-daily-motto">“${safeEsc(motto)}”</div>
          </div>
        `;
      } else {
        const firstDow = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const dows = ['일', '월', '화', '수', '목', '금', '토'];

        let html = '<div class="w95-cal-grid">';
        html += dows
          .map((d, idx) => {
            const cls = idx === 0 ? 'sun' : idx === 6 ? 'sat' : '';
            return `<div class="w95-cal-dow ${cls}">${d}</div>`;
          })
          .join('');

        for (let i = 0; i < firstDow; i++) {
          html += `<div class="w95-cal-day empty"></div>`;
        }

        for (let day = 1; day <= daysInMonth; day++) {
          const dow = (firstDow + day - 1) % 7;
          const classes = ['w95-cal-day'];
          if (dow === 0) classes.push('sun');
          if (dow === 6) classes.push('sat');
          if (isSameYearMonth && day === todayDate) classes.push('today');
          if (day === safeDay) classes.push('selected');
          if (getArchiveLogsForDate(year, month, day).length > 0) classes.push('has-log');
          html += `<div class="${classes.join(' ')}" data-cal-day="${day}">${day}</div>`;
        }
        html += '</div>';

        stageEl.innerHTML = html;
        stageEl.querySelectorAll('[data-cal-day]').forEach(cell => {
          cell.addEventListener('click', () => {
            beep('click');
            widgetStore.calState.selectedDay = Number(cell.dataset.calDay) || 1;
            renderCalendarUI();
          });
        });
      }
    }

    if (infoEl) {
      infoEl.textContent = `${year}-${String(month + 1).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
    }

    if (logBoxEl) {
      if (logsOnDay.length > 0) {
        const titles = logsOnDay
          .slice(0, 2)
          .map(it => `「${safeEsc(it.title)}」`)
          .join(', ');
        const extra = logsOnDay.length > 2 ? ` 외 ${logsOnDay.length - 2}건` : '';
        logBoxEl.style.display = 'block';
        logBoxEl.innerHTML = `이 날의 아카이브 (${logsOnDay.length}건): ${titles}${extra}`;
      } else {
        logBoxEl.style.display = 'none';
      }
    }
  }

  function openCalendarWidget() {
    const anchor = getRightDesktopAnchor(232, 268);
    const calIcon = `
      <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="2" y="3" width="12" height="11" fill="#ffffff" stroke="#111111" stroke-width="1.5"/>
        <rect x="2" y="3" width="12" height="3" fill="#8b0000"/>
      </svg>`;

    const el = createWidgetShell({
      id: 'widget-calendar',
      title: 'Calendar 95 (옛날 캘린더)',
      iconSvg: calIcon,
      width: 232,
      defaultLeft: anchor.left,
      defaultTop: anchor.top,
      defaultDesktopPinned: true,
      bodyHtml: `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:6px;">
          <span style="font-family:'Consolas',monospace;font-size:0.7rem;font-weight:900;color:#222;">CAL95.EXE</span>
          <div style="display:flex;gap:3px;">
            <button type="button" class="w95-cal-nav-btn" id="w95-cal-view-daily">일력</button>
            <button type="button" class="w95-cal-nav-btn" id="w95-cal-view-monthly">월력</button>
          </div>
        </div>
        <div class="w95-cal-header">
          <button type="button" class="w95-cal-nav-btn" id="w95-cal-prev" title="이전">◀</button>
          <span id="w95-cal-ym">----.--</span>
          <button type="button" class="w95-cal-nav-btn" id="w95-cal-next" title="다음">▶</button>
        </div>
        <div id="w95-cal-stage"></div>
        <div id="w95-cal-log-box" class="w95-cal-log-box" style="display:none;"></div>
        <div class="w95-cal-footer">
          <span id="w95-cal-selected">----.--.--</span>
          <button type="button" class="w95-cal-nav-btn" id="w95-cal-today">오늘로</button>
        </div>
      `
    });

    if (!el.dataset.calBound) {
      el.dataset.calBound = 'true';

      el.querySelector('#w95-cal-view-daily')?.addEventListener('click', () => {
        beep('click');
        widgetStore.calState.viewMode = 'daily';
        saveWidgetPrefs({ calViewMode: 'daily' });
        renderCalendarUI();
      });

      el.querySelector('#w95-cal-view-monthly')?.addEventListener('click', () => {
        beep('click');
        widgetStore.calState.viewMode = 'monthly';
        saveWidgetPrefs({ calViewMode: 'monthly' });
        renderCalendarUI();
      });

      el.querySelector('#w95-cal-prev')?.addEventListener('click', () => {
        beep('click');
        if (widgetStore.calState.viewMode === 'daily') {
          stepSelectedCalendarDay(-1);
          return;
        }
        if (widgetStore.calState.month === 0) {
          widgetStore.calState.year -= 1;
          widgetStore.calState.month = 11;
        } else {
          widgetStore.calState.month -= 1;
        }
        const maxDay = new Date(widgetStore.calState.year, widgetStore.calState.month + 1, 0).getDate();
        widgetStore.calState.selectedDay = Math.min(widgetStore.calState.selectedDay || 1, maxDay);
        renderCalendarUI();
      });

      el.querySelector('#w95-cal-next')?.addEventListener('click', () => {
        beep('click');
        if (widgetStore.calState.viewMode === 'daily') {
          stepSelectedCalendarDay(1);
          return;
        }
        if (widgetStore.calState.month === 11) {
          widgetStore.calState.year += 1;
          widgetStore.calState.month = 0;
        } else {
          widgetStore.calState.month += 1;
        }
        const maxDay = new Date(widgetStore.calState.year, widgetStore.calState.month + 1, 0).getDate();
        widgetStore.calState.selectedDay = Math.min(widgetStore.calState.selectedDay || 1, maxDay);
        renderCalendarUI();
      });

      el.querySelector('#w95-cal-today')?.addEventListener('click', () => {
        beep('click');
        const now = new Date();
        widgetStore.calState.year = now.getFullYear();
        widgetStore.calState.month = now.getMonth();
        widgetStore.calState.selectedDay = now.getDate();
        renderCalendarUI();
      });
    }

    renderCalendarUI();
  }

  // ------------------------------------------------------------
  // 6. 바탕화면 포스트잇 메모(Memo 95) 위젯
  // ------------------------------------------------------------
  function openStickyNoteWidget() {
    const anchor = getRightDesktopAnchor(232, 540);
    const memoIcon = `
      <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="2" y="2" width="12" height="12" fill="#fff68f" stroke="#111111" stroke-width="1.5"/>
        <path fill="#111111" d="M4 5h8v1H4V5zm0 3h8v1H4V8zm0 3h5v1H4v-1z"/>
      </svg>`;

    const el = createWidgetShell({
      id: 'widget-sticky-note',
      title: 'Memo 95 (바탕화면 메모)',
      iconSvg: memoIcon,
      width: 232,
      defaultLeft: anchor.left,
      defaultTop: anchor.top,
      defaultDesktopPinned: true,
      bodyHtml: `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:6px;">
          <span style="font-family:'Consolas',monospace;font-size:0.68rem;font-weight:900;color:#333;" id="w95-memo-status">자동 저장됨</span>
          <div style="display:flex;gap:3px;">
            <button type="button" class="w95-cal-nav-btn" data-memo-color="yellow" style="background:#fff68f;">노랑</button>
            <button type="button" class="w95-cal-nav-btn" data-memo-color="sky" style="background:#ccf2ff;">하늘</button>
            <button type="button" class="w95-cal-nav-btn" data-memo-color="green" style="background:#d4f8d4;">연두</button>
          </div>
        </div>
        <textarea id="w95-memo-textarea" class="w95-memo-area ${safeEsc(widgetStore.memoState.theme)}" placeholder="바탕화면에 남겨둘 메모를 입력하십시오...">${safeEsc(widgetStore.memoState.text)}</textarea>
      `
    });

    if (!el.dataset.memoBound) {
      el.dataset.memoBound = 'true';
      const ta = el.querySelector('#w95-memo-textarea');
      const st = el.querySelector('#w95-memo-status');

      ta?.addEventListener('input', () => {
        widgetStore.memoState.text = ta.value;
        saveWidgetPrefs({ memoText: ta.value });
        if (st) st.textContent = '저장 완료';
      });

      el.querySelectorAll('[data-memo-color]').forEach(btn => {
        btn.addEventListener('click', () => {
          beep('click');
          const color = btn.dataset.memoColor || 'yellow';
          widgetStore.memoState.theme = color;
          saveWidgetPrefs({ memoTheme: color });
          if (ta) {
            ta.classList.remove('yellow', 'sky', 'green');
            ta.classList.add(color);
          }
        });
      });
    }
  }

  // ------------------------------------------------------------
  // 7. 시스템 모니터(SysMon 95) 바탕화면 위젯
  // ------------------------------------------------------------
  function renderSystemMonitorUI() {
    const win = widgetStore.widgets.get('widget-sysmon');
    if (!win || win.classList.contains('hidden')) return;

    const screen = win.querySelector('#w95-sysmon-screen');
    if (!screen) return;

    const itemCount = Array.isArray(window.archiveItems) ? window.archiveItems.length : 0;
    const openWinCount = document.querySelectorAll('.os-window.open').length;
    const me = typeof window.getCurrentUser === 'function' ? window.getCurrentUser() : null;
    const uname = me?.username || '공용';
    const pts =
      me && me.role !== 'public' && uname !== '공용' && typeof window.getUserPoints === 'function'
        ? `${Math.round(Number(window.getUserPoints(uname)) || 0).toLocaleString('ko-KR')} pt`
        : '비로그인';

    const bars = Array.from({ length: 12 }, (_, idx) => {
      const base = 22 + ((idx * 19 + openWinCount * 11 + Math.floor(Math.random() * 48)) % 76);
      const color = base > 82 ? '#ff4757' : base > 62 ? '#ffd83b' : '#00ff66';
      return `<div class="w95-sysmon-bar" style="height:${base}%;background:${color};"></div>`;
    }).join('');

    screen.innerHTML = `
      <div class="w95-sysmon-row"><span>USER / POINT</span><span style="color:#ffd83b;">${safeEsc(uname)} (${safeEsc(pts)})</span></div>
      <div class="w95-sysmon-row"><span>ARCHIVE DB</span><span>${itemCount} RECORDS</span></div>
      <div class="w95-sysmon-row"><span>ACTIVE TASKS</span><span>${openWinCount} WINDOWS</span></div>
      <div class="w95-sysmon-bars">${bars}</div>
    `;
  }

  function openSystemMonitorWidget() {
    const sysIcon = `
      <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="2" y="2" width="12" height="12" fill="#111111" stroke="#ffffff" stroke-width="1"/>
        <path fill="#00ff66" d="M3 10h2v3H3v-3zm3-3h2v6H6V7zm3-2h2v8H9V5zm3 4h1v4h-1V9z"/>
      </svg>`;

    createWidgetShell({
      id: 'widget-sysmon',
      title: 'SysMon 95 (전산 모니터)',
      iconSvg: sysIcon,
      width: 232,
      defaultLeft: 24,
      defaultTop: 360,
      defaultDesktopPinned: true,
      bodyHtml: `<div id="w95-sysmon-screen" class="w95-sysmon-screen">로딩 중...</div>`
    });

    renderSystemMonitorUI();
    if (!widgetStore.sysmonTimer) {
      widgetStore.sysmonTimer = setInterval(renderSystemMonitorUI, 1500);
    }
  }

  // ------------------------------------------------------------
  // 8. 사서교사 임용(부산) 2차 면접 대비 위젯 + 내장 브라우저 연결
  // ------------------------------------------------------------
  function launchBusanInterviewInBrowser() {
    beep('open');
    if (typeof window.openBusanInterviewInBrowser === 'function') {
      window.openBusanInterviewInBrowser();
      return;
    }
    if (typeof window.openVirtualBrowser === 'function') {
      window.openVirtualBrowser(BUSAN_INTERVIEW_URL);
      return;
    }
    if (typeof window.openWindow === 'function') {
      window.openWindow('win-browser');
    }
  }

  function openBusanInterviewWidget() {
    const interviewIcon = `
      <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="2" y="2" width="12" height="12" fill="#48dbfb" stroke="#111111" stroke-width="1.5"/>
        <rect x="4" y="5" width="8" height="2" fill="#000080"/>
        <rect x="4" y="9" width="5" height="2" fill="#111111"/>
      </svg>`;

    const el = createWidgetShell({
      id: 'widget-busan-interview',
      title: BUSAN_INTERVIEW_TITLE,
      iconSvg: interviewIcon,
      width: 288,
      defaultLeft: 420,
      defaultTop: 350,
      defaultDesktopPinned: false,
      bodyHtml: `
        <div class="w95-interview-box">
          <div class="w95-interview-badge">BUSAN · LIB TEACHER 2ND</div>
          <div style="font-size:0.86rem;font-weight:900;margin-bottom:4px;">사서교사 임용(부산) 2차 면접 대비</div>
          <div style="font-size:0.74rem;font-weight:700;color:#333;line-height:1.4;">
            내장 브라우저(EXPLORER95) 창에서 면접 대비 학습 자료를 바로 열 수 있습니다.
          </div>
          <div class="w95-interview-url">${safeEsc(BUSAN_INTERVIEW_URL)}</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr auto;gap:6px;">
          <button type="button" class="w95-mini-btn active" id="w95-open-interview-browser">내장 브라우저에서 열기</button>
          <a class="w95-mini-btn" href="${safeEsc(BUSAN_INTERVIEW_URL)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-flex;align-items:center;">새 탭</a>
        </div>
      `
    });

    if (!el.dataset.interviewBound) {
      el.dataset.interviewBound = 'true';
      el.querySelector('#w95-open-interview-browser')?.addEventListener('click', () => {
        launchBusanInterviewInBrowser();
      });
    }
  }

  // ------------------------------------------------------------
  // 9. 바탕화면 위젯 런처 / 관리 창 & 우하단 미니 트레이
  // ------------------------------------------------------------
  function toggleDesktopWidget(id, openerFn) {
    const existing = widgetStore.widgets.get(id);
    if (existing && !existing.classList.contains('hidden')) {
      beep('close');
      stopWidgetMedia(existing);
      existing.classList.add('hidden');
      saveWidgetPosition(
        id,
        existing.offsetLeft,
        existing.offsetTop,
        false,
        existing.classList.contains('desktop-pinned')
      );
    } else {
      beep('open');
      openerFn();
    }
  }

  function resetDesktopWidgets() {
    beep('open');
    try {
      localStorage.removeItem(WIDGET_STATE_KEY);
    } catch {}
    widgetStore.widgets.forEach((el, id) => {
      stopWidgetMedia(el);
      el.remove();
      widgetStore.widgets.delete(id);
    });
    openClockWidget();
    openCalendarWidget();
  }

  function openWidgetLauncher() {
    const dockIcon = `
      <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="2" y="2" width="5" height="5" fill="#ffd83b" stroke="#111111" stroke-width="1"/>
        <rect x="9" y="2" width="5" height="5" fill="#48dbfb" stroke="#111111" stroke-width="1"/>
        <rect x="2" y="9" width="5" height="5" fill="#2ed573" stroke="#111111" stroke-width="1"/>
        <rect x="9" y="9" width="5" height="5" fill="#ff9ff3" stroke="#111111" stroke-width="1"/>
      </svg>`;

    const el = createWidgetShell({
      id: 'widget-launcher',
      title: 'Desktop Gadgets (위젯 관리)',
      iconSvg: dockIcon,
      width: 276,
      defaultLeft: 260,
      defaultTop: 96,
      defaultDesktopPinned: false,
      bodyHtml: `
        <div style="font-size:0.74rem;font-weight:800;color:#222;margin-bottom:8px;line-height:1.4;">
          바탕화면에 띄울 위젯을 선택하십시오. 각 위젯 상단의 <b>[DESK]</b> 버튼을 누르면 바탕화면 배경에 고정됩니다.
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px;">
          <button type="button" class="w95-mini-btn" id="w95-dock-clock">시계 (Clock 95)</button>
          <button type="button" class="w95-mini-btn" id="w95-dock-cal">옛날 캘린더</button>
          <button type="button" class="w95-mini-btn" id="w95-dock-memo">바탕화면 메모</button>
          <button type="button" class="w95-mini-btn" id="w95-dock-sysmon">시스템 모니터</button>
          <button type="button" class="w95-mini-btn" id="w95-dock-cd">CD 플레이어</button>
          <button type="button" class="w95-mini-btn" id="w95-dock-mood">기분별 음악 AI</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr auto;gap:6px;">
          <button type="button" class="w95-mini-btn" id="w95-dock-interview">부산 사서교사 면접</button>
          <button type="button" class="w95-mini-btn active" id="w95-dock-reset" title="시계·캘린더 기본 위치로 초기화">기본 배치</button>
        </div>
      `
    });

    if (!el.dataset.dockBound) {
      el.dataset.dockBound = 'true';
      el.querySelector('#w95-dock-clock')?.addEventListener('click', () =>
        toggleDesktopWidget('widget-clock', openClockWidget)
      );
      el.querySelector('#w95-dock-cal')?.addEventListener('click', () =>
        toggleDesktopWidget('widget-calendar', openCalendarWidget)
      );
      el.querySelector('#w95-dock-memo')?.addEventListener('click', () =>
        toggleDesktopWidget('widget-sticky-note', openStickyNoteWidget)
      );
      el.querySelector('#w95-dock-sysmon')?.addEventListener('click', () =>
        toggleDesktopWidget('widget-sysmon', openSystemMonitorWidget)
      );
      el.querySelector('#w95-dock-cd')?.addEventListener('click', () =>
        toggleDesktopWidget('widget-cd-player', openCdPlayerWidget)
      );
      el.querySelector('#w95-dock-mood')?.addEventListener('click', () =>
        toggleDesktopWidget('widget-mood-music', openMoodMusicWidget)
      );
      el.querySelector('#w95-dock-interview')?.addEventListener('click', () =>
        toggleDesktopWidget('widget-busan-interview', openBusanInterviewWidget)
      );
      el.querySelector('#w95-dock-reset')?.addEventListener('click', () => {
        resetDesktopWidgets();
      });
    }
  }

  function mountDesktopWidgetTray() {
    if (document.getElementById('w95-desktop-widget-tray')) return;
    const tray = document.createElement('div');
    tray.id = 'w95-desktop-widget-tray';
    tray.innerHTML = `
      <button type="button" id="w95-tray-clock" title="바탕화면 시계 열기/닫기">시계</button>
      <button type="button" id="w95-tray-cal" title="바탕화면 옛날 캘린더 열기/닫기">달력</button>
      <button type="button" id="w95-tray-memo" title="바탕화면 메모 열기/닫기">메모</button>
      <button type="button" id="w95-tray-more" style="background:#ffd83b;" title="전체 바탕화면 위젯 관리">+위젯</button>
    `;
    (document.getElementById('dynamic-windows-container') || document.body).appendChild(tray);

    tray.querySelector('#w95-tray-clock')?.addEventListener('click', () =>
      toggleDesktopWidget('widget-clock', openClockWidget)
    );
    tray.querySelector('#w95-tray-cal')?.addEventListener('click', () =>
      toggleDesktopWidget('widget-calendar', openCalendarWidget)
    );
    tray.querySelector('#w95-tray-memo')?.addEventListener('click', () =>
      toggleDesktopWidget('widget-sticky-note', openStickyNoteWidget)
    );
    tray.querySelector('#w95-tray-more')?.addEventListener('click', () => {
      toggleDesktopWidget('widget-launcher', openWidgetLauncher);
    });
  }

  function handleWidgetViewportResize() {
    syncWidgetViewportVars();
    widgetStore.widgets.forEach((el, id) => {
      if (!el || el.classList.contains('hidden')) return;
      const rect = el.getBoundingClientRect();
      const clamped = clampWidgetPos(
        rect.left,
        rect.top,
        el.offsetWidth || 260,
        el.offsetHeight || 180
      );
      el.style.width = `${clamped.width}px`;
      el.style.left = `${clamped.left}px`;
      el.style.top = `${clamped.top}px`;
      if (!id.startsWith('widget-gray-noise-popup-')) {
        saveWidgetPosition(id, clamped.left, clamped.top, true, el.classList.contains('desktop-pinned'));
      }
    });
  }

  window.addEventListener('resize', handleWidgetViewportResize, { passive: true });
  window.addEventListener('orientationchange', handleWidgetViewportResize, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', handleWidgetViewportResize, { passive: true });
  }

  window.addEventListener('DOMContentLoaded', () => {
    ensureWidgetStyles();
    syncWidgetViewportVars();
    bindPlaybackSyncEvents();
    mountDesktopWidgetTray();

    const saved = loadSavedWidgetPositions();
    const { isMobile } = getViewportMetrics();

    // 데스크톱 첫 방문 시 시계 & 옛날 캘린더를 바탕화면에 기본 배치 (사용자가 명시적으로 닫아둔 경우 제외)
    const shouldAutoShowClock =
      saved['widget-clock'] ? Boolean(saved['widget-clock'].open) : !isMobile;
    const shouldAutoShowCal =
      saved['widget-calendar'] ? Boolean(saved['widget-calendar'].open) : !isMobile;

    if (shouldAutoShowClock) openClockWidget();
    if (shouldAutoShowCal) openCalendarWidget();
    if (saved['widget-sticky-note']?.open) openStickyNoteWidget();
    if (saved['widget-sysmon']?.open) openSystemMonitorWidget();
    if (saved['widget-cd-player']?.open) openCdPlayerWidget();
    if (saved['widget-mood-music']?.open) openMoodMusicWidget();
    if (saved['widget-busan-interview']?.open) openBusanInterviewWidget();
  });

  window.Win95Widgets = {
    open: openCdPlayerWidget,
    openCdPlayer: openCdPlayerWidget,
    openClock: openClockWidget,
    openCalendar: openCalendarWidget,
    openStickyNote: openStickyNoteWidget,
    openSystemMonitor: openSystemMonitorWidget,
    openWidgetLauncher,
    resetDesktopWidgets,
    openMoodMusic: openMoodMusicWidget,
    openBusanInterview: openBusanInterviewWidget,
    openInterviewInBrowser: launchBusanInterviewInBrowser,
    openGrayNoise: openGrayNoiseEasterEgg,
    recommendMoodMusic: recommendMusicLocally,
    loadTrackToCd: loadAndPlayTrackInCd,
    playStandaloneYouTube: playTrackStandaloneYouTube,
    pauseStandaloneYouTube,
    emitPlaybackSync,
    searchYouTube: trackOrQuery => {
      const resolved =
        typeof trackOrQuery === 'string'
          ? resolveTrackYouTubeSource({ title: trackOrQuery, creator: '' })
          : resolveTrackYouTubeSource(trackOrQuery);
      openCdPlayerWidget();
      return renderStandaloneYouTubePlayer(resolved, { autoplay: true, startSec: 0 });
    },
    create: createWidgetShell,
    syncTracks: () => {
      syncTracksFromArchive();
      renderCdPlayerUI();
      renderMoodMusicUI();
      renderCalendarUI();
      renderSystemMonitorUI();
    }
  };
})();
