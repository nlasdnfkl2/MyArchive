// ============================================================
// MY-ARCHIVE 95 OS — Virtual Retro Browser (EXPLORER95.EXE) & OS Shell
// (1995 Dot-Pixel UI, YouTube/Book/Web Reader, Zoom Scaling & Archive Clipper)
// ============================================================

window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
window.__MOD_VERSIONS.browserApp = typeof APP_BUILD_VERSION !== 'undefined' ? APP_BUILD_VERSION : 'v2026.12.07-01';

const BROWSER_BM_CACHE_KEY = 'myarchive95_bookmarks_v1';
const OS_PREFS_STORAGE_KEY = 'myarchive95_os_prefs_v2';
const INITIAL_SETUP_STORAGE_KEY = 'myarchive95_setup_v1';

const BUSAN_INTERVIEW_URL = 'https://nlasdnfkl2.github.io/Imyong_Myeonjeob_LibTeacher_plus/';
const BUSAN_INTERVIEW_LABEL = '사서교사 임용(부산) 2차 면접 대비';

const DISPLAY_WALLPAPERS = [
  { id: 'solid-teal', label: '단색 — 클래식 틸', swatch: '#008080', mode: 'solid' },
  { id: 'solid-navy', label: '단색 — 미드나잇 네이비', swatch: '#102542', mode: 'solid' },
  { id: 'solid-paper', label: '단색 — 아이보리 페이퍼', swatch: '#f4f1ea', mode: 'solid' },
  { id: 'solid-charcoal', label: '단색 — 차콜 블랙', swatch: '#141416', mode: 'solid' },
  { id: 'brick', label: '벽돌 — 브루탈 브릭', swatch: '#6e2626', mode: 'brick' },
  { id: 'grid', label: '격자 — 블루프린트 그리드', swatch: '#16324f', mode: 'grid' },
  { id: 'olive', label: '단색 — 올리브 그린', swatch: '#3b5323', mode: 'solid' },
  { id: 'plum', label: '단색 — 빈티지 플럼', swatch: '#4a2545', mode: 'solid' }
];

const ALL_THEME_CLASSES = [
  'theme-teal', 'theme-navy', 'theme-olive', 'theme-plum', 'theme-brick', 'theme-matrix',
  'theme-solid-teal', 'theme-solid-navy', 'theme-solid-paper', 'theme-solid-charcoal',
  'theme-paper', 'theme-charcoal', 'theme-grid',
  'wp-solid', 'wp-brick', 'wp-grid'
];

const BROWSER_ZOOM_LEVELS = [0.5, 0.75, 1, 1.25];

const browserState = {
  history: [],
  historyIdx: -1,
  currentPage: null, // { url, title, creator, category, coverUrl, isYouTube, videoId }
  viewMode: 'reader', // 'reader' | 'iframe'
  zoomLevel: 1,
  bookmarks: [],
  bmFilter: 'ALL',
  abortCtrl: null
};

// 1995년 16x16 도트 픽셀 SVG 아이콘 (이모지 미사용)
const BROWSER_PIXEL_ICONS = {
  globe: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#000000" d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2V1z"/>
      <path fill="#0000ff" d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2V2z"/>
      <path fill="#00ff00" d="M6 2h3v2H7v1H5V3h1V2zm4 3h3v3h-2v2H9V7h1V5zM3 7h3v3H5v2H3V7z"/>
      <path fill="#ffffff" d="M4 3h2v1H4V3z"/>
    </svg>`,
  display: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#000000" d="M1 2h14v10H9v2h3v1H4v-1h3v-2H1V2z"/>
      <path fill="#c0c0c0" d="M2 3h12v8H2V3z"/>
      <path fill="#008080" d="M3 4h10v6H3V4z"/>
      <path fill="#ffff00" d="M5 5h3v2H5V5z"/>
    </svg>`,
  music: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#000000" d="M6 2h7v9h-1v2H9v-3h2V5H7v7H6v2H3v-3h3V2z"/>
      <path fill="#00ffff" d="M7 3h5v1H7V3z"/>
    </svg>`,
  disk: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#000000" d="M2 1h10l2 2v12H2V1z"/>
      <path fill="#000080" d="M3 2h8l2 2v10H3V2z"/>
      <path fill="#c0c0c0" d="M5 2h5v4H5V2z"/>
      <path fill="#ffffff" d="M4 8h8v5H4V8z"/>
    </svg>`,
  folder: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#000000" d="M1 3h5l2 2h7v9H1V3z"/>
      <path fill="#ffff00" d="M2 4h3l2 2h7v7H2V4z"/>
    </svg>`,
  star: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#000000" d="M7 1h2v3h5v2h-3v2h1v4H9v-2H7v2H4V8h1V6H2V4h5V1z"/>
      <path fill="#ffff00" d="M7 2h2v3h4v1h-3v2h1v3H9V9H7v2H5V8h1V6H3V5h4V2z"/>
    </svg>`,
  movie: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <path fill="#000000" d="M2 3h12v10H2V3z"/>
      <path fill="#ffffff" d="M3 4h2v2H3V4zm4 0h2v2H7V4zm4 0h2v2h-2V4z"/>
      <path fill="#c0c0c0" d="M3 7h10v5H3V7z"/>
    </svg>`,
  book: `
    <svg class="pixel-svg-14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px;">
      <rect x="2" y="1" width="12" height="14" fill="#000080" stroke="#111"/>
      <rect x="4" y="3" width="8" height="3" fill="#ffffff"/>
    </svg>`
};

function isBusanInterviewUrl(url) {
  const s = String(url || '').trim().toLowerCase();
  return s === BUSAN_INTERVIEW_URL.toLowerCase() || s.includes('nlasdnfkl2.github.io/imyong_myeonjeob_libteacher_plus');
}

function buildScaledIframeMarkup(src, title, baseHeight = 355) {
  const z = Number(browserState.zoomLevel) || 1;
  const invPct = (100 / z).toFixed(4);
  const scaledHeight = Math.round(baseHeight / z);
  return `
    <div class="br-iframe-box" data-base-height="${baseHeight}" style="width:100%; height:${baseHeight}px; overflow:hidden; border:2px solid #111; background:#ffffff; position:relative;">
      <iframe
        class="br-zoomable-iframe"
        src="${esc(src)}"
        title="${esc(title)}"
        style="width:${invPct}%; height:${scaledHeight}px; transform:scale(${z}); transform-origin:0 0; border:0; background:#ffffff; display:block;"
        loading="eager"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen>
      </iframe>
    </div>
  `;
}

function applyBrowserZoom() {
  const z = Number(browserState.zoomLevel) || 1;

  document.querySelectorAll('.br-zoom-btn').forEach(btn => {
    const btnZ = Number(btn.dataset.zoom);
    const active = Math.abs(btnZ - z) < 0.001;
    btn.classList.toggle('yellow', active);
    btn.style.fontWeight = active ? '900' : '800';
  });

  const viewport = document.getElementById('br-viewport');
  if (!viewport) return;

  const iframeBoxes = viewport.querySelectorAll('.br-iframe-box');
  if (iframeBoxes.length > 0) {
    iframeBoxes.forEach(box => {
      const baseH = Number(box.dataset.baseHeight) || 355;
      const ifr = box.querySelector('.br-zoomable-iframe');
      if (!ifr) return;
      ifr.style.width = `${(100 / z).toFixed(4)}%`;
      ifr.style.height = `${Math.round(baseH / z)}px`;
      ifr.style.transform = `scale(${z})`;
      ifr.style.transformOrigin = '0 0';
    });
    return;
  }

  const readerWrap = viewport.querySelector('#br-reader-content');
  if (readerWrap) {
    if (Math.abs(z - 1) < 0.001) {
      readerWrap.style.transform = 'none';
      readerWrap.style.width = '100%';
    } else {
      readerWrap.style.transform = `scale(${z})`;
      readerWrap.style.transformOrigin = '0 0';
      readerWrap.style.width = `${(100 / z).toFixed(4)}%`;
    }
  }
}

function setBrowserZoom(nextZoom) {
  const parsed = Number(nextZoom);
  browserState.zoomLevel = BROWSER_ZOOM_LEVELS.includes(parsed) ? parsed : 1;
  applyBrowserZoom();
  const statusEl = document.getElementById('br-status-text');
  if (statusEl) {
    statusEl.textContent = `화면 배율: ${Math.round(browserState.zoomLevel * 100)}% 적용됨`;
  }
}

function renderBusanInterviewEmbeddedView(viewport, statusEl) {
  browserState.currentPage = {
    url: BUSAN_INTERVIEW_URL,
    title: BUSAN_INTERVIEW_LABEL,
    creator: '부산 사서교사 임용 2차 대비',
    category: '기타',
    coverUrl: '',
    isYouTube: false,
    videoId: ''
  };

  if (statusEl) statusEl.textContent = `완료 — ${BUSAN_INTERVIEW_LABEL} (${Math.round(browserState.zoomLevel * 100)}%)`;

  viewport.innerHTML = `
    <div id="br-reader-content">
      <div style="border-bottom:2px solid #111; padding-bottom:8px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <div>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:2px;">
            <span class="tag-mini" style="background:#000080; color:#ffd83b;">2차 면접 대비</span>
            <strong style="font-size:0.98rem;">${esc(BUSAN_INTERVIEW_LABEL)}</strong>
          </div>
          <div style="font-size:0.74rem; color:#444; font-family:var(--font-mono);">${esc(BUSAN_INTERVIEW_URL)}</div>
        </div>
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          <button type="button" class="btn95 sm" id="br-interview-widget-btn">면접 위젯 열기</button>
          <a class="btn95 yellow sm" href="${esc(BUSAN_INTERVIEW_URL)}" target="_blank" rel="noopener noreferrer">새 탭에서 열기</a>
        </div>
      </div>

      <div style="background:#fff6bf; border:1.5px solid #111; padding:5px 8px; font-size:0.73rem; font-weight:800; margin-bottom:8px;">
        상단 배율 버튼(50%~125%)으로 프레임 화면 크기를 조절할 수 있습니다. 외부 사이트 보안 정책으로 로드가 제한될 경우 [새 탭에서 열기]를 이용해 주십시오.
      </div>

      ${buildScaledIframeMarkup(BUSAN_INTERVIEW_URL, BUSAN_INTERVIEW_LABEL, 325)}
    </div>
  `;

  applyBrowserZoom();

  viewport.querySelector('#br-interview-widget-btn')?.addEventListener('click', () => {
    playRetroTone('open');
    if (window.Win95Widgets && typeof window.Win95Widgets.openBusanInterview === 'function') {
      window.Win95Widgets.openBusanInterview();
    }
  });
}

function openBusanInterviewInBrowser() {
  openVirtualBrowser(BUSAN_INTERVIEW_URL);
}

function isYoutubeAssetUrl(url) {
  return /(youtube\.com|youtu\.be|ytimg\.com|ggpht\.com)/i.test(String(url || ''));
}

function extractYouTubeVideoId(url) {
  const str = String(url || '').trim();
  const m = str.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : '';
}

function inferCategoryFromUrlOrTitle(url, title) {
  const text = `${url} ${title}`.toLowerCase();
  if (/youtube\.com|youtu\.be|melon|genie|bugs|spotify|soundcloud|music|앨범|노래|가사|ost|플레이리스트/.test(text)) {
    return '음악';
  }
  if (/netflix|watcha|tving|wavve|imdb|tmdb|movie|film|영화|드라마|예고편|트레일러/.test(text)) {
    return '영상';
  }
  if (/yes24|kyobo|aladin|ridibooks|books\.google|wikipedia|도서|소설|출판|서평|책/.test(text)) {
    return '도서';
  }
  return '기타';
}

function normalizeWallpaperId(raw) {
  const cleaned = String(raw || '').trim().replace(/^theme-/, '');
  const map = {
    teal: 'solid-teal',
    navy: 'solid-navy',
    paper: 'solid-paper',
    charcoal: 'solid-charcoal',
    matrix: 'solid-charcoal'
  };
  const mapped = map[cleaned] || cleaned || 'solid-teal';
  return DISPLAY_WALLPAPERS.some(w => w.id === mapped) ? mapped : 'solid-teal';
}

function getWallpaperMeta(rawId) {
  const normId = normalizeWallpaperId(rawId);
  return DISPLAY_WALLPAPERS.find(w => w.id === normId) || DISPLAY_WALLPAPERS[0];
}

// ============================================================
// 1. OS 개인화 환경설정 동기화 & 바탕화면 우클릭 메뉴
// ============================================================
function readRawJsonStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeRawJsonStorage(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

function loadOsPrefs() {
  const directPrefs = readRawJsonStorage(OS_PREFS_STORAGE_KEY);
  const basePrefs = (typeof loadLocalCache === 'function' && typeof STORAGE_KEYS !== 'undefined')
    ? (loadLocalCache(STORAGE_KEYS.PREFS, {}) || {})
    : {};
  const initSetup = readRawJsonStorage(INITIAL_SETUP_STORAGE_KEY);
  const me = typeof getCurrentUser === 'function' ? getCurrentUser() : null;

  const tDirect = Number(directPrefs.updatedAt || 0);
  const tBase = Number(basePrefs.updatedAt || 0);
  const mergedTime = Math.max(tDirect, tBase, 0);

  const primary = tDirect >= tBase ? directPrefs : basePrefs;
  const secondary = tDirect >= tBase ? basePrefs : directPrefs;
  const src = { ...initSetup, ...secondary, ...primary };

  const wallpaper = normalizeWallpaperId(src.wallpaper || src.theme || 'solid-teal');
  const crtScanline = typeof src.crtScanline === 'boolean'
    ? src.crtScanline
    : (typeof src.crt === 'boolean' ? src.crt : false);

  return {
    ownerName: String(src.ownerName || (me && me.username) || '문태양').trim() || '문태양',
    wallpaper,
    crtScanline,
    autoSort: Boolean(src.autoSort),
    updatedAt: mergedTime
  };
}

function saveOsPrefs(nextPartial = {}) {
  const current = loadOsPrefs();
  const me = typeof getCurrentUser === 'function' ? getCurrentUser() : null;

  const nextWallpaperRaw = Object.prototype.hasOwnProperty.call(nextPartial, 'wallpaper')
    ? nextPartial.wallpaper
    : (Object.prototype.hasOwnProperty.call(nextPartial, 'theme') ? nextPartial.theme : current.wallpaper);

  const nextCrtRaw = Object.prototype.hasOwnProperty.call(nextPartial, 'crtScanline')
    ? nextPartial.crtScanline
    : (Object.prototype.hasOwnProperty.call(nextPartial, 'crt') ? nextPartial.crt : current.crtScanline);

  const merged = {
    ...current,
    ...nextPartial,
    wallpaper: normalizeWallpaperId(nextWallpaperRaw),
    crtScanline: Boolean(nextCrtRaw),
    ownerName: (
      Object.prototype.hasOwnProperty.call(nextPartial, 'ownerName')
        ? nextPartial.ownerName
        : current.ownerName
    )?.trim() || (me && me.username) || '문태양',
    updatedAt: Date.now()
  };

  writeRawJsonStorage(OS_PREFS_STORAGE_KEY, merged);

  if (typeof loadLocalCache === 'function' && typeof saveLocalCache === 'function' && typeof STORAGE_KEYS !== 'undefined') {
    const existingCache = loadLocalCache(STORAGE_KEYS.PREFS, {}) || {};
    saveLocalCache(STORAGE_KEYS.PREFS, {
      ...existingCache,
      ownerName: merged.ownerName,
      theme: merged.wallpaper,
      wallpaper: merged.wallpaper,
      crt: merged.crtScanline,
      crtScanline: merged.crtScanline,
      autoSort: merged.autoSort,
      updatedAt: merged.updatedAt
    });
  }

  const existingSetup = readRawJsonStorage(INITIAL_SETUP_STORAGE_KEY);
  if (Object.keys(existingSetup).length > 0) {
    writeRawJsonStorage(INITIAL_SETUP_STORAGE_KEY, {
      ...existingSetup,
      theme: merged.wallpaper,
      crt: merged.crtScanline
    });
  }

  applyOsPrefsToDom(merged);
  window.dispatchEvent(new CustomEvent('os:prefs-changed', { detail: merged }));
  return merged;
}

function applyWallpaperToSurface(el, wpMeta) {
  if (!el) return;
  el.style.setProperty('background-color', wpMeta.swatch, 'important');

  if (wpMeta.mode === 'brick') {
    el.style.setProperty(
      'background-image',
      `linear-gradient(335deg, rgba(17,17,17,0.42) 23px, transparent 23px),
       linear-gradient(155deg, rgba(17,17,17,0.42) 23px, transparent 23px),
       linear-gradient(335deg, rgba(17,17,17,0.42) 23px, transparent 23px),
       linear-gradient(155deg, rgba(17,17,17,0.42) 23px, transparent 23px)`,
      'important'
    );
    el.style.setProperty('background-size', '58px 58px', 'important');
    el.style.setProperty('background-position', '0px 2px, 4px 35px, 29px 31px, 33px 6px', 'important');
  } else if (wpMeta.mode === 'grid') {
    el.style.setProperty(
      'background-image',
      `linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px),
       linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)`,
      'important'
    );
    el.style.setProperty('background-size', '24px 24px', 'important');
    el.style.setProperty('background-position', '0 0', 'important');
  } else {
    el.style.setProperty('background-image', 'none', 'important');
    el.style.removeProperty('background-size');
    el.style.removeProperty('background-position');
  }
}

function applyOsPrefsToDom(prefs) {
  const p = prefs || loadOsPrefs();
  const wpMeta = getWallpaperMeta(p.wallpaper);
  const wpId = wpMeta.id;

  document.body.classList.remove(...ALL_THEME_CLASSES);
  document.body.classList.add(`theme-${wpId}`, `wp-${wpMeta.mode}`);
  document.body.dataset.wallpaper = wpId;
  document.body.dataset.wallpaperMode = wpMeta.mode;
  document.body.style.setProperty('--os-wallpaper-color', wpMeta.swatch);

  const surfaces = [
    document.body,
    document.getElementById('desktop'),
    document.querySelector('.desktop'),
    document.querySelector('.os-desktop')
  ].filter(Boolean);

  surfaces.forEach(el => applyWallpaperToSurface(el, wpMeta));

  const crtEnabled = Boolean(p.crtScanline);
  const crtOverlay = document.getElementById('crt-overlay') || document.querySelector('.crt-overlay');
  if (crtOverlay) {
    crtOverlay.classList.toggle('hidden', !crtEnabled);
    crtOverlay.style.display = crtEnabled ? '' : 'none';
  }

  const topChk = document.getElementById('chk-crt');
  if (topChk && topChk.checked !== crtEnabled) topChk.checked = crtEnabled;

  const dispChk = document.getElementById('chk-crt-scanline');
  if (dispChk && dispChk.checked !== crtEnabled) dispChk.checked = crtEnabled;

  syncDisplayWindowUI({ ...p, wallpaper: wpId, crtScanline: crtEnabled });
}

function syncDisplayWindowUI(prefs) {
  const p = prefs || loadOsPrefs();
  const activeWpId = normalizeWallpaperId(p.wallpaper);
  const win = document.getElementById('win-display-props');
  if (!win) return;

  win.querySelectorAll('[data-wp]').forEach(btn => {
    const isActive = normalizeWallpaperId(btn.dataset.wp) === activeWpId;
    btn.classList.toggle('yellow', isActive);
    btn.style.outline = isActive ? '2px solid #111111' : '';
    btn.style.fontWeight = isActive ? '900' : '800';
  });

  const chk = win.querySelector('#chk-crt-scanline');
  if (chk) chk.checked = Boolean(p.crtScanline);

  const inp = win.querySelector('#inp-os-owner');
  if (inp && document.activeElement !== inp) {
    inp.value = p.ownerName || '문태양';
  }
}

function initOsWallpaperAndCrt() {
  applyOsPrefsToDom(loadOsPrefs());

  document.getElementById('chk-crt')?.addEventListener('change', e => {
    saveOsPrefs({ crtScanline: Boolean(e.target.checked) });
    if (typeof playRetroTone === 'function') playRetroTone('click');
  });

  window.addEventListener('storage', e => {
    if (
      !e ||
      e.key === OS_PREFS_STORAGE_KEY ||
      e.key === INITIAL_SETUP_STORAGE_KEY ||
      (typeof STORAGE_KEYS !== 'undefined' && e.key === STORAGE_KEYS.PREFS)
    ) {
      applyOsPrefsToDom(loadOsPrefs());
    }
  });

  window.addEventListener('os:prefs-changed', ev => {
    if (ev && ev.detail) applyOsPrefsToDom(ev.detail);
  });

  // 1. 바탕화면 아이콘 이벤트 연결
  let iconBtn = document.getElementById('icon-browser');
  const iconContainer = document.querySelector('.desktop-icons');
  if (!iconBtn && iconContainer) {
    iconBtn = document.createElement('button');
    iconBtn.type = 'button';
    iconBtn.className = 'desk-icon';
    iconBtn.id = 'icon-browser';
    iconBtn.innerHTML = `
      <div class="desk-icon-box" style="background:var(--brutal-sky); display:flex; align-items:center; justify-content:center;">${BROWSER_PIXEL_ICONS.globe}</div>
      <span>정보바다 탐색기</span>
    `;
    iconContainer.appendChild(iconBtn);
  }
  iconBtn?.addEventListener('click', () => openVirtualBrowser());

  // 2. 시작 메뉴 항목 이벤트 연결
  const startMenuList = document.querySelector('#start-menu .start-menu-items') || document.getElementById('start-menu');
  let itemBrowser = document.getElementById('sm-browser');
  if (!itemBrowser && startMenuList) {
    itemBrowser = document.createElement('button');
    itemBrowser.type = 'button';
    itemBrowser.className = 'start-item';
    itemBrowser.id = 'sm-browser';
    itemBrowser.innerHTML = `${BROWSER_PIXEL_ICONS.globe}<span>정보바다 탐색기 95 (YouTube·도서·웹)</span>`;
    startMenuList.appendChild(itemBrowser);
  }
  itemBrowser?.addEventListener('click', () => openVirtualBrowser());

  let itemDisplay = document.getElementById('sm-display');
  if (!itemDisplay && startMenuList) {
    itemDisplay = document.createElement('button');
    itemDisplay.type = 'button';
    itemDisplay.className = 'start-item';
    itemDisplay.id = 'sm-display';
    itemDisplay.innerHTML = `${BROWSER_PIXEL_ICONS.display}<span>디스플레이 등록 정보 (테마·CRT)</span>`;
    startMenuList.appendChild(itemDisplay);
  }
  itemDisplay?.addEventListener('click', () => openDisplayPropsWindow());

  // 3. 상단 메뉴바 이벤트 연결
  const firstMenuDrop = document.querySelector('.menu-item-wrap .menu-dropdown');
  let mnuBr = document.getElementById('mnu-open-browser');
  if (!mnuBr && firstMenuDrop) {
    mnuBr = document.createElement('button');
    mnuBr.type = 'button';
    mnuBr.className = 'menu-drop-item';
    mnuBr.id = 'mnu-open-browser';
    mnuBr.textContent = '[WEB] 정보바다 탐색기 95 열기...';
    firstMenuDrop.prepend(mnuBr);
  }
  mnuBr?.addEventListener('click', () => openVirtualBrowser());

  document.getElementById('mnu-open-display')?.addEventListener('click', () => openDisplayPropsWindow());

  // 4. 창 제목 표시줄 더블클릭 시 최대화/원래 크기 토글
  document.addEventListener('dblclick', e => {
    const titlebar = e.target.closest('.win-titlebar');
    if (!titlebar || e.target.closest('.win-controls')) return;
    const win = titlebar.closest('.floating-win');
    if (!win) return;
    win.classList.toggle('win-maximized');
    playRetroTone('click');
  });

  // 5. 바탕화면 우클릭 컨텍스트 메뉴
  ensureDesktopContextMenu();
  document.addEventListener('contextmenu', e => {
    if (e.target.closest('.floating-win, #start-menu, .taskbar, .top-menubar, input, textarea')) return;
    e.preventDefault();
    showDesktopContextMenu(e.clientX, e.clientY);
  });

  document.addEventListener('click', () => {
    const ctx = document.getElementById('win95-desk-ctx');
    if (ctx) ctx.style.display = 'none';
  });
}

function ensureDesktopContextMenu() {
  if (document.getElementById('win95-desk-ctx')) return;
  const menu = document.createElement('div');
  menu.id = 'win95-desk-ctx';
  menu.style.cssText = `
    display:none; position:fixed; z-index:99999; width:220px;
    background:var(--win-gray, #c0c0c0); border:2px solid #111111;
    box-shadow:3px 3px 0px #111111, inset 1px 1px 0 #ffffff;
    padding:3px; font-size:0.8rem; font-weight:800;
  `;
  menu.innerHTML = `
    <button type="button" class="ctx-item" data-ctx="browser">[WEB] 정보바다 탐색기 95 열기</button>
    <button type="button" class="ctx-item" data-ctx="jukebox">[AUD] 주크박스 95 열기</button>
    <button type="button" class="ctx-item" data-ctx="new">[NEW] 새 감상 기록 등록</button>
    <button type="button" class="ctx-item" data-ctx="memo">[TXT] 퀵 메모장 열기</button>
    <div style="height:2px; background:#808080; border-bottom:1px solid #fff; margin:3px 2px;"></div>
    <button type="button" class="ctx-item" data-ctx="sync">[SYN] 중앙 시트 새로 고침(E)</button>
    <button type="button" class="ctx-item" data-ctx="display">[SYS] 디스플레이 등록 정보(R)...</button>
  `;
  document.body.appendChild(menu);

  menu.querySelectorAll('.ctx-item').forEach(btn => {
    btn.style.cssText = `
      display:block; width:100%; text-align:left; background:transparent;
      border:0; padding:6px 10px; font-weight:800; cursor:pointer; color:#111111;
    `;
    btn.addEventListener('mouseenter', () => {
      btn.style.background = '#000080';
      btn.style.color = '#ffffff';
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.background = 'transparent';
      btn.style.color = '#111111';
    });
    btn.addEventListener('click', () => {
      menu.style.display = 'none';
      const act = btn.dataset.ctx;
      if (act === 'browser') openVirtualBrowser();
      else if (act === 'jukebox') { openWindow('win-jukebox'); updateJukebox(); }
      else if (act === 'new') openRegisterModal();
      else if (act === 'memo') openMemoWindow();
      else if (act === 'sync') loadArchiveData(true);
      else if (act === 'display') openDisplayPropsWindow();
    });
  });
}

function showDesktopContextMenu(x, y) {
  const startMenu = document.getElementById('start-menu');
  if (startMenu) {
    startMenu.classList.remove('open');
    startMenu.classList.add('hidden');
  }
  document.getElementById('btn-start')?.classList.remove('pressed');
  document.querySelectorAll('.menu-item.open').forEach(el => el.classList.remove('open'));

  const menu = document.getElementById('win95-desk-ctx');
  if (!menu) return;
  menu.style.display = 'block';
  const maxX = window.innerWidth - 230;
  const maxY = window.innerHeight - 230;
  menu.style.left = `${Math.max(8, Math.min(x, maxX))}px`;
  menu.style.top = `${Math.max(28, Math.min(y, maxY))}px`;
  playRetroTone('click');
}

// ============================================================
// 2. 디스플레이 등록 정보 (DISPLAY95.EXE — 단색/벽돌/격자 & CRT 동기화)
// ============================================================
function openDisplayPropsWindow() {
  let win = document.getElementById('win-display-props');
  if (!win) {
    win = document.createElement('div');
    win.className = 'floating-win';
    win.id = 'win-display-props';
    win.dataset.winTitle = '[SYS] 디스플레이 등록 정보';
    win.style.top = '90px';
    win.style.left = '240px';
    win.style.width = '450px';
    win.innerHTML = `
      <div class="win-titlebar draggable">
        <div class="win-title-left"><span class="win-title-dot" style="background:var(--brutal-sky);"></span><span>디스플레이 및 시스템 등록 정보</span></div>
        <div class="win-controls">
          <button type="button" class="win-ctrl-btn close" data-action="close" data-target="win-display-props">X</button>
        </div>
      </div>
      <div class="win-body">
        <div class="sunken-box" style="margin-bottom:10px;">
          <div class="box-head"><span>바탕화면 배경 테마 (단색 · 벽돌 · 격자)</span><span class="tag-mini">WALLPAPER</span></div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            ${DISPLAY_WALLPAPERS.map(wp => `
              <button type="button" class="btn95 sm" data-wp="${wp.id}" style="display:flex; align-items:center; gap:6px; text-align:left;">
                <span style="display:inline-block;width:12px;height:12px;background:${wp.swatch};border:1.5px solid #111;flex-shrink:0;"></span>
                <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(wp.label)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="sunken-box" style="margin-bottom:10px;">
          <div class="box-head"><span>브라운관(CRT) 효과 &amp; 사용자 등록</span><span class="tag-mini">SYSTEM</span></div>
          <label style="display:flex; align-items:center; gap:8px; font-size:0.82rem; font-weight:800; margin-bottom:10px; cursor:pointer;">
            <input type="checkbox" id="chk-crt-scanline" />
            <span>CRT 모니터 스캔라인(주사선) 오버레이 켜기</span>
          </label>
          <div>
            <label style="display:block; font-size:0.78rem; font-weight:800; margin-bottom:3px;">워크스테이션 소유자 이름</label>
            <div style="display:flex; gap:6px;">
              <input type="text" id="inp-os-owner" style="flex:1;" placeholder="예: 문태양" />
              <button type="button" class="btn95 yellow sm" id="btn-save-os-prefs">적용</button>
            </div>
          </div>
        </div>
      </div>
    `;
    (document.getElementById('dynamic-windows-container') || document.body).appendChild(win);
    enableWindowDrag(win);

    win.querySelectorAll('[data-wp]').forEach(btn => {
      btn.addEventListener('click', () => {
        saveOsPrefs({ wallpaper: btn.dataset.wp });
        playRetroTone('click');
      });
    });

    win.querySelector('#chk-crt-scanline')?.addEventListener('change', e => {
      saveOsPrefs({ crtScanline: Boolean(e.target.checked) });
      playRetroTone('click');
    });

    win.querySelector('#btn-save-os-prefs')?.addEventListener('click', () => {
      const me = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
      const nextOwner = win.querySelector('#inp-os-owner')?.value.trim() || (me && me.username) || '문태양';
      const nextCrt = Boolean(win.querySelector('#chk-crt-scanline')?.checked);
      saveOsPrefs({ ownerName: nextOwner, crtScanline: nextCrt });
      playRetroTone('open');
      closeWindow('win-display-props');
    });
  }

  syncDisplayWindowUI(loadOsPrefs());
  openWindow('win-display-props');
}

// ============================================================
// 3. 가상 레트로 웹 · 도서 · 유튜브 탐색기 (EXPLORER95.EXE)
// ============================================================
function ensureVirtualBrowserWindow() {
  let win = document.getElementById('win-browser');
  if (win) return win;

  win = document.createElement('div');
  win.className = 'floating-win';
  win.id = 'win-browser';
  win.dataset.winTitle = '[WEB] 정보바다 탐색기 95';
  win.style.top = '42px';
  win.style.left = '110px';
  win.style.width = '840px';

  win.innerHTML = `
    <div class="win-titlebar draggable" style="background:#000080; color:#ffffff;">
      <div class="win-title-left">
        <span class="win-title-dot" style="background:var(--brutal-sky);"></span>
        <span id="br-titlebar-text">MY-EXPLORER 95 — Internet, Book &amp; YouTube Browser</span>
      </div>
      <div class="win-controls">
        <button type="button" class="win-ctrl-btn" data-action="minimize" data-target="win-browser">_</button>
        <button type="button" class="win-ctrl-btn close" data-action="close" data-target="win-browser">X</button>
      </div>
    </div>

    <div class="win-body" style="padding:8px;">
      <div style="display:flex; flex-wrap:wrap; gap:4px; align-items:center; margin-bottom:6px; padding-bottom:6px; border-bottom:2px solid #808080;">
        <button type="button" class="btn95 sm" id="br-btn-back" disabled>&lt; 뒤로</button>
        <button type="button" class="btn95 sm" id="br-btn-fwd" disabled>앞으로 &gt;</button>
        <button type="button" class="btn95 sm" id="br-btn-reload">[R] 새로고침</button>
        <button type="button" class="btn95 sm" id="br-btn-home">[H] 시작페이지</button>
        <button type="button" class="btn95 sky sm" id="br-btn-toggle-bm">${BROWSER_PIXEL_ICONS.folder} 즐겨찾기 서랍</button>

        <div style="display:inline-flex; align-items:center; gap:2px; background:var(--win-gray); border:1.5px solid #808080; padding:1px 3px;" title="화면 배율 조절 (iframe 역비율 스케일링)">
          <span style="font-size:0.68rem; font-weight:900; padding:0 3px; color:#222;">배율:</span>
          ${BROWSER_ZOOM_LEVELS.map(z => `
            <button type="button" class="btn95 sm br-zoom-btn ${z === 1 ? 'yellow' : ''}" data-zoom="${z}" style="padding:1px 5px; font-size:0.68rem; min-height:22px;">${Math.round(z * 100)}%</button>
          `).join('')}
        </div>

        <div style="margin-left:auto; display:flex; gap:4px; flex-wrap:wrap;">
          <button type="button" class="btn95 yellow sm" id="br-btn-add-bm">${BROWSER_PIXEL_ICONS.star} 즐겨찾기 추가</button>
          <button type="button" class="btn95 pink sm" id="br-btn-clip-archive">${BROWSER_PIXEL_ICONS.disk} 이 페이지 감상 기록하기</button>
        </div>
      </div>

      <form id="br-addr-form" style="display:flex; gap:5px; align-items:center; margin-bottom:7px; flex-wrap:wrap;">
        <span style="font-size:0.76rem; font-weight:900; padding:0 4px;">주소(D):</span>
        <input type="text" id="br-addr-inp" placeholder="URL(https://...), 유튜브(yt: 검색어), 또는 도서(book: 책제목) 입력..." style="flex:1; min-width:220px; font-family:var(--font-mono); font-size:0.8rem;" />
        <button type="submit" class="btn95 yellow sm">이동 (Go)</button>
        <button type="button" class="btn95 sm" id="br-btn-mode" title="표시 방식 전환">뷰: 리더모드</button>
      </form>

      <form id="br-clip-drawer" class="sunken-box" style="display:none; margin-bottom:8px; background:#fffbe6; border:2px solid #111;">
        <div class="box-head" style="margin-bottom:6px;">
          <span>[ARCHIVE CLIPPER] 현재 탐색 중인 페이지·도서·영상 즉석 아카이브 저장</span>
          <button type="button" class="btn95 sm" id="br-clip-close" style="padding:1px 7px;">닫기 X</button>
        </div>
        <div style="display:grid; grid-template-columns:100px 1fr 1fr 130px; gap:6px; margin-bottom:6px;">
          <select id="br-clip-cat" class="win95-select">
            <option value="도서">도서</option>
            <option value="음악" selected>음악</option>
            <option value="영상">영상</option>
            <option value="기타">기타</option>
          </select>
          <input type="text" id="br-clip-title" placeholder="작품 제목 *" required />
          <input type="text" id="br-clip-creator" placeholder="저자 / 제작자 / 채널 *" required />
          <select id="br-clip-rating" class="win95-select">
            <option value="5">[5점] 최고 명작</option>
            <option value="4">[4점] 적극 추천</option>
            <option value="3">[3점] 무난함</option>
            <option value="2">[2점] 아쉬움</option>
            <option value="1">[1점] 비추천</option>
          </select>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <input type="text" id="br-clip-review" placeholder="지금 읽고 듣고 보면서 느낀 한줄 감상평을 남겨 주십시오..." required style="flex:1; min-width:200px;" />
          <label id="br-clip-share-wrap" style="display:flex; align-items:center; gap:4px; font-size:0.75rem; font-weight:800; cursor:pointer; background:#fff; border:1.5px solid #111; padding:3px 7px;">
            <input type="checkbox" id="br-clip-share" checked />
            <span id="br-clip-share-label">[SHARE] 광장 게시판 공유</span>
          </label>
          <button type="submit" class="btn95 green sm" id="br-clip-submit">시트에 즉시 저장</button>
        </div>
      </form>

      <div style="display:grid; grid-template-columns:1fr; gap:8px;" id="br-main-split">
        <div id="br-bm-sidebar" class="sunken-box" style="display:none; background:var(--win-gray); max-height:430px; overflow-y:auto;">
          <div class="box-head">
            <span>[BM] 내 즐겨찾기 폴더</span>
            <span class="tag-mini" id="br-bm-count">0건</span>
          </div>
          <div style="display:flex; gap:4px; margin-bottom:6px; flex-wrap:wrap;">
            ${['ALL', '도서', '음악', '영상', '기타'].map(c => `
              <button type="button" class="btn95 sm" data-bm-cat="${c}" style="padding:2px 6px; font-size:0.7rem;">${c === 'ALL' ? '전체' : c}</button>
            `).join('')}
          </div>
          <div id="br-bm-list" style="display:flex; flex-direction:column; gap:5px;"></div>
        </div>

        <div id="br-viewport" class="sunken-box" style="background:#ffffff; min-height:390px; max-height:440px; overflow:auto; padding:12px;">
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px; padding:3px 7px; background:var(--win-gray); border:1.5px solid #808080; font-size:0.72rem; font-weight:800;">
        <span id="br-status-text">준비 완료 — MY-PORTAL 95</span>
        <span style="font-family:var(--font-mono);">[NET] 56.6 Kbps Connected · [정보바다 영역]</span>
      </div>
    </div>
  `;

  (document.getElementById('dynamic-windows-container') || document.body).appendChild(win);
  enableWindowDrag(win);
  bindVirtualBrowserEvents();
  return win;
}

function bindVirtualBrowserEvents() {
  document.getElementById('br-addr-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const raw = (document.getElementById('br-addr-inp')?.value || '').trim();
    if (!raw) return;
    navigateVirtualBrowser(raw, true);
  });

  document.querySelectorAll('.br-zoom-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      playRetroTone('click');
      setBrowserZoom(btn.dataset.zoom);
    });
  });

  document.getElementById('br-btn-back')?.addEventListener('click', () => {
    if (browserState.historyIdx > 0) {
      browserState.historyIdx -= 1;
      playRetroTone('click');
      navigateVirtualBrowser(browserState.history[browserState.historyIdx], false);
    }
  });

  document.getElementById('br-btn-fwd')?.addEventListener('click', () => {
    if (browserState.historyIdx < browserState.history.length - 1) {
      browserState.historyIdx += 1;
      playRetroTone('click');
      navigateVirtualBrowser(browserState.history[browserState.historyIdx], false);
    }
  });

  document.getElementById('br-btn-reload')?.addEventListener('click', () => {
    const cur = browserState.history[browserState.historyIdx] || 'about:home';
    playRetroTone('click');
    navigateVirtualBrowser(cur, false);
  });

  document.getElementById('br-btn-home')?.addEventListener('click', () => {
    playRetroTone('click');
    navigateVirtualBrowser('about:home', true);
  });

  document.getElementById('br-btn-mode')?.addEventListener('click', e => {
    browserState.viewMode = browserState.viewMode === 'reader' ? 'iframe' : 'reader';
    e.currentTarget.textContent = browserState.viewMode === 'reader' ? '뷰: 리더모드' : '뷰: 라이브프레임';
    playRetroTone('click');
    const cur = browserState.history[browserState.historyIdx] || 'about:home';
    navigateVirtualBrowser(cur, false);
  });

  document.getElementById('br-btn-toggle-bm')?.addEventListener('click', () => {
    const split = document.getElementById('br-main-split');
    const sidebar = document.getElementById('br-bm-sidebar');
    if (!split || !sidebar) return;
    const willShow = sidebar.style.display === 'none';
    sidebar.style.display = willShow ? 'block' : 'none';
    split.style.gridTemplateColumns = willShow ? '235px 1fr' : '1fr';
    playRetroTone('click');
    if (willShow) loadBrowserBookmarks();
  });

  document.querySelectorAll('[data-bm-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      browserState.bmFilter = btn.dataset.bmCat;
      renderBrowserBookmarks();
    });
  });

  document.getElementById('br-btn-add-bm')?.addEventListener('click', async () => {
    const page = browserState.currentPage;
    if (!page || !page.url || page.url === 'about:home') {
      showWin95MessageBox('즐겨찾기 안내 — EXPLORER 95', '먼저 저장할 웹페이지, 도서 또는 YouTube 영상을 탐색해 주십시오.', 'boom');
      return;
    }

    const newBm = {
      id: `BM-${Date.now()}`,
      createdAt: normalizeDateString(''),
      category: page.category || '기타',
      title: page.title || page.url,
      creator: page.creator || 'WEB',
      url: page.url,
      coverUrl: page.coverUrl || '',
      memo: ''
    };

    browserState.bookmarks.unshift(newBm);
    saveLocalCache(BROWSER_BM_CACHE_KEY, browserState.bookmarks);
    renderBrowserBookmarks();
    playRetroTone('open');

    try {
      const res = await fetch(GAS_WEB_APP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'save_bookmark', ...newBm })
      });
      const json = await res.json();
      if (json.status === 'success' && json.bookmark) {
        browserState.bookmarks[0] = json.bookmark;
        saveLocalCache(BROWSER_BM_CACHE_KEY, browserState.bookmarks);
        renderBrowserBookmarks();
      }
    } catch {}

    showWin95MessageBox('즐겨찾기 저장 완료 — EXPLORER 95', `「${newBm.title}」 페이지가 즐겨찾기에 등록되었습니다.`, 'open');
  });

  document.getElementById('br-btn-clip-archive')?.addEventListener('click', () => {
    const drawer = document.getElementById('br-clip-drawer');
    if (!drawer) return;
    const page = browserState.currentPage || {};
    const me = typeof getCurrentUser === 'function' ? getCurrentUser() : { username: '문태양', role: 'owner' };
    const isPublicAccount = me.role === 'public' || me.username === '공용';

    document.getElementById('br-clip-cat').value = ['도서', '음악', '영상', '기타'].includes(page.category) ? page.category : '음악';
    document.getElementById('br-clip-title').value = page.title && page.url !== 'about:home' ? page.title : '';
    document.getElementById('br-clip-creator').value = page.creator || '';
    document.getElementById('br-clip-review').value = '';

    const shareChk = document.getElementById('br-clip-share');
    const shareLbl = document.getElementById('br-clip-share-label');
    if (shareChk) {
      shareChk.checked = true;
      shareChk.disabled = isPublicAccount;
    }
    if (shareLbl) {
      shareLbl.textContent = isPublicAccount
        ? '[SHARE] 광장 게시판 자동 공개 (공용)'
        : '[SHARE] 광장 게시판 공유';
    }

    drawer.style.display = 'block';
    playRetroTone('open');
    document.getElementById('br-clip-review')?.focus();
  });

  document.getElementById('br-clip-close')?.addEventListener('click', () => {
    const drawer = document.getElementById('br-clip-drawer');
    if (drawer) drawer.style.display = 'none';
  });

  document.getElementById('br-clip-drawer')?.addEventListener('submit', async e => {
    e.preventDefault();
    const page = browserState.currentPage || {};
    const category = document.getElementById('br-clip-cat').value;
    const title = document.getElementById('br-clip-title').value.trim();
    const creator = document.getElementById('br-clip-creator').value.trim();
    const rating = Number(document.getElementById('br-clip-rating').value) || 5;
    const review = document.getElementById('br-clip-review').value.trim();
    if (!title || !creator || !review) return;

    const btn = document.getElementById('br-clip-submit');
    btn.disabled = true;
    btn.textContent = '저장 중...';
    setLoadingCursor(true);

    try {
      const me = typeof getCurrentUser === 'function' ? getCurrentUser() : { username: '문태양', role: 'owner' };
      const isPublicAccount = me.role === 'public' || me.username === '공용';
      const isShared = isPublicAccount ? true : (document.getElementById('br-clip-share')?.checked !== false);

      const rawCover = String(page.coverUrl || '').trim();
      const safeCoverUrl = (category === '음악' && isYoutubeAssetUrl(rawCover)) ? '' : rawCover;

      const genreLabel = page.isYouTube
        ? 'YouTube 스트림'
        : (category === '도서' ? (page.genre || '도서 서지') : '웹 탐색 기록');

      const payload = {
        action: 'create',
        category,
        title,
        creator,
        genre: genreLabel,
        rating,
        watchDate: normalizeDateString(''),
        review,
        coverUrl: safeCoverUrl,
        sourceUrl: page.url && page.url !== 'about:home' ? page.url : '',
        owner: me.username,
        shared: isShared ? 'Y' : 'N'
      };
      const res = await fetch(GAS_WEB_APP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (json.status === 'duplicate') {
        showWin95MessageBox('중복 기록 안내 — EXPLORER 95', json.message || '이미 동일한 기록이 등록되어 있습니다.', 'boom');
        return;
      }
      if (json.status === 'success' && json.item) {
        playRetroTone('fanfare');
        archiveItems.unshift(json.item);
        saveLocalCache(STORAGE_KEYS.ARCHIVE, archiveItems);
        refreshAllViews();
        document.getElementById('br-clip-drawer').style.display = 'none';
        showWin95MessageBox('즉석 아카이브 저장 완료 — EXPLORER 95', `「${title}」 감상 기록이 중앙 시트와 메인 화면에 즉시 반영되었습니다.`, 'open');
      } else {
        showWin95MessageBox('저장 안내 — EXPLORER 95', json.message || '기록을 저장하지 못했습니다.', 'boom');
      }
    } catch {
      showWin95MessageBox('통신 오류 — EXPLORER 95', '중앙 서버 회선 연결 중 오류가 발생했습니다.', 'boom');
    } finally {
      btn.disabled = false;
      btn.textContent = '시트에 즉시 저장';
      setLoadingCursor(false);
    }
  });
}

function updateBrowserNavButtons() {
  const backBtn = document.getElementById('br-btn-back');
  const fwdBtn = document.getElementById('br-btn-fwd');
  if (backBtn) backBtn.disabled = browserState.historyIdx <= 0;
  if (fwdBtn) fwdBtn.disabled = browserState.historyIdx >= browserState.history.length - 1;
}

function openVirtualBrowser(initialTarget = 'about:home') {
  ensureVirtualBrowserWindow();
  openWindow('win-browser');
  loadBrowserBookmarks();
  navigateVirtualBrowser(initialTarget, true);
}

function openVirtualBrowserWithQuery(query, isYouTube = true) {
  const target = isYouTube ? `yt:${query}` : query;
  openVirtualBrowser(target);
}

async function navigateVirtualBrowser(rawTarget, pushHistory = true) {
  ensureVirtualBrowserWindow();
  const target = String(rawTarget || 'about:home').trim();

  if (pushHistory) {
    browserState.history = browserState.history.slice(0, browserState.historyIdx + 1);
    browserState.history.push(target);
    browserState.historyIdx = browserState.history.length - 1;
  }
  updateBrowserNavButtons();

  const addrInp = document.getElementById('br-addr-inp');
  if (addrInp) addrInp.value = target;

  const viewport = document.getElementById('br-viewport');
  const statusEl = document.getElementById('br-status-text');
  if (!viewport) return;

  if (target === 'about:home') {
    browserState.currentPage = { url: 'about:home', title: 'MY-PORTAL 95 시작페이지', category: '기타' };
    if (statusEl) statusEl.textContent = '완료 — MY-PORTAL 95 시작페이지';
    renderBrowserPortalHome(viewport);
    return;
  }

  // 도서 검색 분기 (book: 검색어 / 책: 검색어 / 도서: 검색어)
  if (/^(book|도서|책):/i.test(target)) {
    const query = target.replace(/^(book|도서|책):/i, '').trim();
    await renderBrowserBookSearch(viewport, query);
    return;
  }

  const isUrl = /^https?:\/\//i.test(target) || /^[a-z0-9-]+\.[a-z]{2,}/i.test(target);
  if (target.toLowerCase().startsWith('yt:') || !isUrl) {
    const query = target.replace(/^yt:/i, '').trim();
    await renderBrowserYouTubeSearch(viewport, query);
    return;
  }

  const fullUrl = /^https?:\/\//i.test(target) ? target : `https://${target}`;
  if (addrInp) addrInp.value = fullUrl;

  if (isBusanInterviewUrl(fullUrl)) {
    renderBusanInterviewEmbeddedView(viewport, statusEl);
    return;
  }

  const directVid = extractYouTubeVideoId(fullUrl);
  if (directVid) {
    if (statusEl) statusEl.textContent = 'YouTube 스트림 연결 중...';
    let ytTitle = `YouTube 영상 (${directVid})`;
    let ytCreator = 'YouTube';
    try {
      const metaRes = await fetch(`${GAS_WEB_APP_URL}?action=webmeta&url=${encodeURIComponent(fullUrl)}`);
      const metaJson = await metaRes.json();
      if (metaJson.status === 'success') {
        ytTitle = metaJson.title || ytTitle;
        ytCreator = metaJson.siteName || ytCreator;
      }
    } catch {}

    browserState.currentPage = {
      url: fullUrl,
      title: ytTitle,
      creator: ytCreator,
      category: '음악',
      coverUrl: `https://i.ytimg.com/vi/${directVid}/hqdefault.jpg`,
      isYouTube: true,
      videoId: directVid
    };

    if (statusEl) statusEl.textContent = `완료 — ${ytTitle}`;
    viewport.innerHTML = `
      <div id="br-reader-content">
        <div style="background:#111; color:#fff; border:2px solid #111; padding:10px; margin-bottom:10px;">
          <div style="aspect-ratio:16/9; max-height:290px; width:100%; background:#000;">
            <iframe src="https://www.youtube.com/embed/${encodeURIComponent(directVid)}?autoplay=1&rel=0&playsinline=1&enablejsapi=1" style="width:100%; height:100%; border:0;" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
          </div>
          <div style="margin-top:8px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <div>
              <div style="font-size:1rem; font-weight:900; color:#ffd83b;">${esc(ytTitle)}</div>
              <div style="font-size:0.78rem; color:#ccc;">채널: ${esc(ytCreator)}</div>
            </div>
            <button type="button" class="btn95 yellow sm" id="br-send-to-jukebox">${BROWSER_PIXEL_ICONS.music} 주크박스 95에서 듣기</button>
          </div>
        </div>
      </div>
    `;
    applyBrowserZoom();
    document.getElementById('br-send-to-jukebox')?.addEventListener('click', () => {
      openWindow('win-jukebox');
      updateJukebox();
      mountYouTubeEmbedInJukebox(directVid, `${ytTitle} (${ytCreator})`);
    });
    return;
  }

  if (browserState.abortCtrl) browserState.abortCtrl.abort();
  const ctrl = new AbortController();
  browserState.abortCtrl = ctrl;
  const timeoutId = setTimeout(() => ctrl.abort(), 12000);

  if (statusEl) statusEl.textContent = `${fullUrl} 사이트에 연결하는 중...`;
  viewport.innerHTML = `<div style="padding:36px; text-align:center; font-weight:900;">[CONNECT] ${esc(fullUrl)} 페이지를 읽어오는 중입니다...</div>`;

  try {
    const res = await fetch(`${GAS_WEB_APP_URL}?action=webmeta&url=${encodeURIComponent(fullUrl)}`, { signal: ctrl.signal });
    const json = await res.json();
    const p = json.page || json;
    if (json.status !== 'success' || !p || !p.title) {
      throw new Error(json.message || '웹 페이지를 읽어올 수 없습니다.');
    }

    const detectedCat = p.category || inferCategoryFromUrlOrTitle(p.url || fullUrl, p.title);
    const siteCreator = p.creator || p.siteName || 'WEB';

    browserState.currentPage = {
      url: p.url || fullUrl,
      title: p.title,
      creator: siteCreator,
      category: detectedCat,
      coverUrl: p.coverUrl || '',
      isYouTube: false,
      videoId: ''
    };

    if (statusEl) statusEl.textContent = `완료 — ${p.title} (${Math.round(browserState.zoomLevel * 100)}%)`;

    if (browserState.viewMode === 'iframe') {
      viewport.innerHTML = `
        <div style="background:#fff6bf; border:1.5px solid #111; padding:6px 8px; font-size:0.75rem; font-weight:800; margin-bottom:6px; display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <span>상단 배율 버튼(50%~125%)으로 축소·확대할 수 있습니다. 보안 정책(X-Frame-Options) 적용 사이트는 [뷰: 리더모드]로 전환하십시오.</span>
          <a class="btn95 sm" href="${esc(p.url || fullUrl)}" target="_blank" rel="noopener noreferrer">새 탭 열기</a>
        </div>
        ${buildScaledIframeMarkup(p.url || fullUrl, p.title || fullUrl, 345)}
      `;
      applyBrowserZoom();
      return;
    }

    const links = Array.isArray(p.links) ? p.links : [];
    viewport.innerHTML = `
      <div id="br-reader-content">
        <div style="border-bottom:2px solid #111; padding-bottom:10px; margin-bottom:10px; display:flex; gap:12px; align-items:flex-start;">
          ${p.coverUrl ? `
            <div style="width:108px; max-height:152px; background:#1a1a1a; border:2px solid #111; flex-shrink:0; display:flex; align-items:center; justify-content:center; overflow:hidden;">
              <img src="${esc(p.coverUrl)}" alt="" style="width:100%; height:auto; max-height:148px; object-fit:contain; display:block;" onerror="this.parentElement.style.display='none';" />
            </div>
          ` : ''}
          <div style="flex:1; min-width:0;">
            <div style="display:flex; gap:6px; margin-bottom:4px; flex-wrap:wrap;">
              <span class="tag-mini">${esc(p.siteName || siteCreator)}</span>
              <span class="tag-mini" style="background:var(--brutal-yellow);">자동분류: ${esc(detectedCat)}</span>
              <a href="${esc(p.url || fullUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:0.74rem; font-weight:800; color:#000080;">[원본 새 탭 열기]</a>
            </div>
            <h2 style="font-size:1.12rem; font-weight:900; margin-bottom:4px;">${esc(p.title)}</h2>
            <div style="font-size:0.78rem; font-weight:700; color:#444;">작성/제공: ${esc(siteCreator)}</div>
          </div>
        </div>

        ${p.description ? `<div style="background:var(--brutal-paper); border:1.5px solid #111; padding:8px 10px; font-size:0.84rem; font-weight:700; margin-bottom:10px;">[SUMMARY] ${esc(p.description)}</div>` : ''}

        ${links.length ? `
          <div style="border-top:1.5px dashed #808080; padding-top:8px;">
            <div style="font-size:0.78rem; font-weight:900; color:#000080; margin-bottom:6px;">[HYPERLINKS] 페이지 내 연결 문서 (클릭하여 계속 탐색)</div>
            <div style="display:flex; flex-direction:column; gap:4px;">
              ${links.map(lk => `
                <a href="#" data-br-link="${esc(lk.url)}" style="font-size:0.8rem; font-weight:700; color:#0000ee; text-decoration:underline; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                  &gt; ${esc(lk.title || lk.text || lk.url)}
                </a>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    applyBrowserZoom();

    viewport.querySelectorAll('[data-br-link]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        playRetroTone('click');
        navigateVirtualBrowser(a.dataset.brLink, true);
      });
    });
  } catch (err) {
    if (statusEl) statusEl.textContent = '페이지 로드 오류';
    viewport.innerHTML = `
      <div style="padding:24px; text-align:center;">
        <p style="font-weight:900; margin-bottom:8px;">페이지를 불러오는 중 오류가 발생했습니다.</p>
        <p style="font-size:0.8rem; color:#555; margin-bottom:12px;">${esc(err.message || '')}</p>
        <a class="btn95 yellow sm" href="${esc(fullUrl)}" target="_blank" rel="noopener noreferrer">외부 새 탭에서 직접 열기</a>
      </div>
    `;
  } finally {
    clearTimeout(timeoutId);
    if (browserState.abortCtrl === ctrl) browserState.abortCtrl = null;
  }
}

function renderBrowserPortalHome(viewport) {
  viewport.innerHTML = `
    <div id="br-reader-content">
      <div style="text-align:center; padding:14px 8px 18px; border-bottom:2px solid #111; margin-bottom:12px; background:linear-gradient(180deg, #e8f4ff 0%, #ffffff 100%);">
        <div style="display:inline-block; background:#000080; color:#ffd83b; font-family:var(--font-mono); font-size:0.74rem; font-weight:900; padding:2px 8px; margin-bottom:6px;">
          WELCOME TO MY-PORTAL 95
        </div>
        <h2 style="font-size:1.25rem; font-weight:900; margin-bottom:4px;">가상 웹 · 도서 · YouTube 탐색기 95</h2>
        <p style="font-size:0.8rem; font-weight:700; color:#444; margin-bottom:12px;">
          <b>yt: 검색어</b>로 영상·음악을, <b>book: 책제목</b>으로 도서 서지를 탐색하고 상단 <b>[이 페이지 감상 기록하기]</b>로 즉시 저장하십시오.
        </p>
        <form id="br-portal-search-form" style="display:flex; max-width:560px; margin:0 auto; gap:6px; flex-wrap:wrap;">
          <input type="text" id="br-portal-q" placeholder="yt: 검색어, book: 도서명 또는 https:// 웹 URL 입력..." style="flex:1; min-width:200px;" />
          <button type="submit" class="btn95 yellow sm">탐색 실행</button>
          <button type="button" class="btn95 sky sm" id="br-portal-book-btn">도서 검색</button>
        </form>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
        <div class="sunken-box" style="background:var(--win-gray);">
          <div class="box-head"><span>[CH] 원클릭 탐색 채널</span><span class="tag-mini">QUICK</span></div>
          <div style="display:flex; flex-direction:column; gap:5px;">
            <button type="button" class="btn95 yellow sm" data-portal-go="${esc(BUSAN_INTERVIEW_URL)}" style="text-align:left;">[2차] ${esc(BUSAN_INTERVIEW_LABEL)}</button>
            <button type="button" class="btn95 sm" data-portal-go="book: 데미안 헤르만 헤세" style="text-align:left;">[BOK] 도서 서지 탐색 예시 (데미안)</button>
            <button type="button" class="btn95 sm" data-portal-go="yt:새벽 감성 인디 음악 플레이리스트" style="text-align:left;">[AUD] 새벽 감성 인디 플레이리스트</button>
            <button type="button" class="btn95 sm" data-portal-go="yt:올해의 추천 영화 예고편" style="text-align:left;">[MOV] 추천 영화 트레일러 탐색</button>
            <button type="button" class="btn95 sm" data-portal-go="https://ko.wikipedia.org/wiki/메인_페이지" style="text-align:left;">[DIC] 위키백과 백과사전 서핑</button>
          </div>
        </div>

        <div class="sunken-box" style="background:var(--win-gray);">
          <div class="box-head"><span>[BM] 최근 저장한 즐겨찾기</span><span class="tag-mini">BOOKMARKS</span></div>
          <div id="br-portal-bm-preview" style="display:flex; flex-direction:column; gap:5px; font-size:0.78rem;"></div>
        </div>
      </div>
    </div>
  `;

  applyBrowserZoom();

  document.getElementById('br-portal-search-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const q = document.getElementById('br-portal-q')?.value.trim();
    if (q) navigateVirtualBrowser(q, true);
  });

  document.getElementById('br-portal-book-btn')?.addEventListener('click', () => {
    const raw = (document.getElementById('br-portal-q')?.value || '').trim();
    if (!raw) {
      document.getElementById('br-portal-q')?.focus();
      return;
    }
    const bookTarget = /^(book|도서|책):/i.test(raw) ? raw : `book: ${raw}`;
    navigateVirtualBrowser(bookTarget, true);
  });

  viewport.querySelectorAll('[data-portal-go]').forEach(btn => {
    btn.addEventListener('click', () => {
      playRetroTone('click');
      navigateVirtualBrowser(btn.dataset.portalGo, true);
    });
  });

  const preview = document.getElementById('br-portal-bm-preview');
  if (preview) {
    const list = browserState.bookmarks.slice(0, 4);
    preview.innerHTML = list.length ? list.map(bm => `
      <button type="button" class="btn95 sm" data-bm-open="${esc(bm.url)}" style="text-align:left; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
        [${esc(bm.category)}] ${esc(bm.title)}
      </button>
    `).join('') : '<div style="color:#555; font-weight:700; padding:6px;">아직 즐겨찾기한 페이지가 없습니다.</div>';

    preview.querySelectorAll('[data-bm-open]').forEach(btn => {
      btn.addEventListener('click', () => navigateVirtualBrowser(btn.dataset.bmOpen, true));
    });
  }
}

async function renderBrowserBookSearch(viewport, query) {
  const statusEl = document.getElementById('br-status-text');
  const q = String(query || '').trim();
  if (!q) {
    viewport.innerHTML = `<div style="padding:24px; text-align:center; font-weight:800;">검색할 도서명이나 저자명을 입력해 주십시오. (예: book: 소년이 온다)</div>`;
    return;
  }

  if (statusEl) statusEl.textContent = `도서 서지 DB에서 「${q}」 조회 중...`;
  viewport.innerHTML = `<div style="padding:36px; text-align:center; font-weight:900;">${BROWSER_PIXEL_ICONS.book} 국내외 도서 서지 DB에서 「${esc(q)}」 자료를 검색하는 중입니다...</div>`;

  try {
    let books = [];
    const seen = new Set();

    const pushBookItem = b => {
      const title = String(b.title || '').trim();
      const creator = String(b.creator || '저자 미상').trim();
      const key = `${title.toLowerCase()}|${creator.toLowerCase()}`;
      if (!title || seen.has(key) || books.length >= 8) return;
      seen.add(key);
      books.push({
        title,
        creator,
        genre: b.genre || '도서',
        year: b.year || '',
        extra: b.extra || '',
        source: b.source || '도서 DB',
        coverUrl: b.coverUrl ? String(b.coverUrl).replace(/^http:\/\//i, 'https://') : '',
        sourceUrl: b.sourceUrl || `https://search.kyobobook.co.kr/search?keyword=${encodeURIComponent(title)}`
      });
    };

    // 1. archive-app.js의 공용 도서 검색 유틸이 있으면 활용
    if (typeof fetchOfficialBookCandidates === 'function') {
      const cands = await fetchOfficialBookCandidates(q);
      cands.forEach(pushBookItem);
    }

    // 2. 부족 시 GAS 백엔드 도서 메타데이터 조회
    if (books.length < 3) {
      try {
        const res = await fetch(`${GAS_WEB_APP_URL}?action=search&q=${encodeURIComponent(q)}&title=${encodeURIComponent(q)}&category=${encodeURIComponent('도서')}`);
        if (res.ok) {
          const json = await res.json();
          (json.candidates || []).forEach(pushBookItem);
        }
      } catch {}
    }

    // 3. Google Books API 직접 보완
    if (books.length < 4) {
      try {
        const gbRes = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=6&printType=books`);
        if (gbRes.ok) {
          const gbJson = await gbRes.json();
          (gbJson.items || []).forEach(v => {
            const info = v.volumeInfo || {};
            const thumb = (info.imageLinks && (info.imageLinks.thumbnail || info.imageLinks.smallThumbnail)) || '';
            pushBookItem({
              title: info.title || '',
              creator: Array.isArray(info.authors) && info.authors.length ? info.authors.join(', ') : '저자 미상',
              genre: Array.isArray(info.categories) && info.categories.length ? info.categories[0] : '도서',
              year: info.publishedDate ? String(info.publishedDate).slice(0, 4) : '',
              extra: info.publisher ? `출판: ${info.publisher}` : '',
              source: 'Google Books',
              coverUrl: thumb.replace('&edge=curl', ''),
              sourceUrl: info.infoLink || info.previewLink || ''
            });
          });
        }
      } catch {}
    }

    if (statusEl) statusEl.textContent = `완료 — 도서 「${q}」 검색 결과 ${books.length}건`;

    if (!books.length) {
      viewport.innerHTML = `
        <div id="br-reader-content" style="padding:24px; text-align:center;">
          <p style="font-weight:900; margin-bottom:8px;">「${esc(q)}」에 대한 서지 검색 결과가 없습니다.</p>
          <a class="btn95 yellow sm" href="https://search.kyobobook.co.kr/search?keyword=${encodeURIComponent(q)}" target="_blank" rel="noopener noreferrer">교보문고에서 직접 검색 &gt;&gt;</a>
        </div>
      `;
      applyBrowserZoom();
      return;
    }

    const first = books[0];
    browserState.currentPage = {
      url: first.sourceUrl,
      title: first.title,
      creator: first.creator,
      category: '도서',
      genre: first.genre,
      coverUrl: first.coverUrl,
      isYouTube: false,
      videoId: ''
    };

    const renderSelectedBookHero = book => `
      <div style="display:flex; gap:12px; align-items:flex-start; background:#fffdf2; border:2px solid #111; padding:10px; margin-bottom:10px;">
        <div style="width:92px; height:132px; background:#1a1a1a; border:2px solid #111; flex-shrink:0; display:flex; align-items:center; justify-content:center; overflow:hidden;">
          <img id="br-book-hero-img" src="${esc(book.coverUrl || (typeof FALLBACK_COVER !== 'undefined' ? FALLBACK_COVER : ''))}" alt="${esc(book.title)}" style="width:100%; height:100%; object-fit:contain; display:block;" />
        </div>
        <div style="flex:1; min-width:0;">
          <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:4px;">
            <span class="tag-mini" style="background:var(--brutal-yellow);">도서 서지</span>
            <span class="tag-mini">${esc(book.source)}</span>
            ${book.year ? `<span class="tag-mini">${esc(book.year)}년</span>` : ''}
          </div>
          <div id="br-book-hero-title" style="font-size:1.05rem; font-weight:900; margin-bottom:3px;">${esc(book.title)}</div>
          <div id="br-book-hero-creator" style="font-size:0.8rem; font-weight:800; color:#333; margin-bottom:6px;">저자: ${esc(book.creator)} ${book.extra ? `· ${esc(book.extra)}` : ''}</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <a id="br-book-hero-link" class="btn95 sky sm" href="${esc(book.sourceUrl)}" target="_blank" rel="noopener noreferrer">서지 원본 보기 &gt;&gt;</a>
            <a class="btn95 sm" href="https://www.aladin.co.kr/search/wsearchresult.aspx?SearchTarget=All&SearchWord=${encodeURIComponent(book.title)}" target="_blank" rel="noopener noreferrer">알라딘 검색</a>
          </div>
        </div>
      </div>
    `;

    viewport.innerHTML = `
      <div id="br-reader-content">
        <div id="br-book-hero-slot">${renderSelectedBookHero(first)}</div>
        <div style="font-size:0.78rem; font-weight:900; margin-bottom:6px;">[BOOK CATALOG] 조회된 도서 목록 (항목 클릭 시 상단 선택 도서 전환 · 상단 버튼으로 즉시 감상 기록 가능)</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
          ${books.map((b, idx) => `
            <div class="br-book-card" data-br-bidx="${idx}" style="display:flex; gap:8px; align-items:center; padding:6px; border:1.5px solid #111; background:${idx === 0 ? '#fff6bf' : '#ffffff'}; cursor:pointer;">
              <div style="width:48px; height:68px; background:#1a1a1a; border:1px solid #111; flex-shrink:0; display:flex; align-items:center; justify-content:center; overflow:hidden;">
                <img src="${esc(b.coverUrl || (typeof FALLBACK_COVER !== 'undefined' ? FALLBACK_COVER : ''))}" alt="" style="width:100%; height:100%; object-fit:contain; display:block;" />
              </div>
              <div style="min-width:0; flex:1;">
                <div style="font-size:0.8rem; font-weight:900; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(b.title)}</div>
                <div style="font-size:0.72rem; font-weight:700; color:#444; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(b.creator)}</div>
                <div style="font-size:0.68rem; color:#666; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(b.source)}${b.year ? ` · ${esc(b.year)}` : ''}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    applyBrowserZoom();

    viewport.querySelectorAll('[data-br-bidx]').forEach(card => {
      card.addEventListener('click', () => {
        const b = books[Number(card.dataset.brBidx)];
        if (!b) return;
        playRetroTone('click');
        browserState.currentPage = {
          url: b.sourceUrl,
          title: b.title,
          creator: b.creator,
          category: '도서',
          genre: b.genre,
          coverUrl: b.coverUrl,
          isYouTube: false,
          videoId: ''
        };
        const slot = document.getElementById('br-book-hero-slot');
        if (slot) slot.innerHTML = renderSelectedBookHero(b);
        viewport.querySelectorAll('[data-br-bidx]').forEach(el => (el.style.background = '#ffffff'));
        card.style.background = '#fff6bf';
      });
    });
  } catch {
    if (statusEl) statusEl.textContent = '도서 검색 오류';
    viewport.innerHTML = `<div style="padding:24px; text-align:center; font-weight:800;">도서 서지 조회 중 통신 오류가 발생했습니다.</div>`;
  }
}

async function renderBrowserYouTubeSearch(viewport, query) {
  const statusEl = document.getElementById('br-status-text');
  if (statusEl) statusEl.textContent = `YouTube에서 「${query}」 검색 중...`;
  viewport.innerHTML = `<div style="padding:36px; text-align:center; font-weight:900;">${BROWSER_PIXEL_ICONS.movie} YouTube 95에서 「${esc(query)}」 영상을 찾는 중입니다...</div>`;

  try {
    const res = await fetch(`${GAS_WEB_APP_URL}?action=ytsearch&q=${encodeURIComponent(query)}&limit=8`);
    const json = await res.json();
    const rawVideos = Array.isArray(json.videos) ? json.videos : [];

    const videos = rawVideos
      .filter(v => v && v.videoId)
      .map(v => ({
        videoId: String(v.videoId).trim(),
        title: String(v.title || query).trim(),
        creator: String(v.channel || v.creator || v.author || 'YouTube').trim(),
        coverUrl: String(v.coverUrl || v.thumbnail || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`).trim(),
        sourceUrl: String(v.sourceUrl || v.url || `https://www.youtube.com/watch?v=${v.videoId}`).trim(),
        duration: String(v.duration || '').trim()
      }));

    if (statusEl) statusEl.textContent = `완료 — 「${query}」 검색 결과 ${videos.length}건`;

    if (!videos.length) {
      viewport.innerHTML = `<div style="padding:24px; text-align:center; font-weight:800;">검색 결과가 없습니다. 다른 키워드로 검색해 주십시오.</div>`;
      return;
    }

    const first = videos[0];
    browserState.currentPage = {
      url: first.sourceUrl,
      title: first.title,
      creator: first.creator,
      category: '음악',
      coverUrl: first.coverUrl,
      isYouTube: true,
      videoId: first.videoId
    };

    viewport.innerHTML = `
      <div id="br-reader-content">
        <div id="br-yt-stage" style="background:#111; color:#fff; border:2px solid #111; padding:8px; margin-bottom:10px;">
          <div style="aspect-ratio:16/9; max-height:245px; width:100%; background:#000;">
            <iframe id="br-yt-iframe" src="https://www.youtube.com/embed/${encodeURIComponent(first.videoId)}?autoplay=1&rel=0&playsinline=1&enablejsapi=1" style="width:100%; height:100%; border:0;" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
          </div>
          <div style="margin-top:6px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <div style="min-width:0; flex:1;">
              <div id="br-yt-now-title" style="font-size:0.92rem; font-weight:900; color:#ffd83b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(first.title)}</div>
              <div id="br-yt-now-chan" style="font-size:0.74rem; color:#ccc;">${esc(first.creator)}</div>
            </div>
            <button type="button" class="btn95 yellow sm" id="br-yt-to-jb">${BROWSER_PIXEL_ICONS.music} 주크박스 95 전송</button>
          </div>
        </div>

        <div style="font-size:0.78rem; font-weight:900; margin-bottom:6px;">[STREAM LIST] 검색된 동영상 목록 (클릭 시 상단 플레이어에서 재생 및 감상 기록 연동)</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
          ${videos.map((v, idx) => `
            <div class="br-yt-card" data-br-vidx="${idx}" style="display:flex; gap:8px; align-items:center; padding:5px; border:1.5px solid #111; background:${idx === 0 ? '#fff6bf' : '#ffffff'}; cursor:pointer;">
              <div style="width:76px; height:48px; background:#000; border:1px solid #111; flex-shrink:0; display:flex; align-items:center; justify-content:center; overflow:hidden;">
                <img src="${esc(v.coverUrl)}" alt="" style="width:100%; height:100%; object-fit:contain; display:block;" />
              </div>
              <div style="min-width:0; flex:1;">
                <div style="font-size:0.78rem; font-weight:900; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(v.title)}</div>
                <div style="font-size:0.7rem; color:#555; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(v.creator)} ${v.duration ? `· ${esc(v.duration)}` : ''}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    applyBrowserZoom();

    document.getElementById('br-yt-to-jb')?.addEventListener('click', () => {
      const cur = browserState.currentPage;
      if (!cur || !cur.videoId) return;
      openWindow('win-jukebox');
      updateJukebox();
      mountYouTubeEmbedInJukebox(cur.videoId, `${cur.title} (${cur.creator})`);
    });

    viewport.querySelectorAll('[data-br-vidx]').forEach(card => {
      card.addEventListener('click', () => {
        const v = videos[Number(card.dataset.brVidx)];
        if (!v) return;
        playRetroTone('click');
        browserState.currentPage = {
          url: v.sourceUrl,
          title: v.title,
          creator: v.creator,
          category: '음악',
          coverUrl: v.coverUrl,
          isYouTube: true,
          videoId: v.videoId
        };
        const ifr = document.getElementById('br-yt-iframe');
        if (ifr) ifr.src = `https://www.youtube.com/embed/${encodeURIComponent(v.videoId)}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`;
        const tEl = document.getElementById('br-yt-now-title');
        const cEl = document.getElementById('br-yt-now-chan');
        if (tEl) tEl.textContent = v.title;
        if (cEl) cEl.textContent = v.creator;

        viewport.querySelectorAll('[data-br-vidx]').forEach(el => (el.style.background = '#ffffff'));
        card.style.background = '#fff6bf';
      });
    });
  } catch {
    viewport.innerHTML = `<div style="padding:24px; text-align:center; font-weight:800;">YouTube 검색 중 오류가 발생했습니다.</div>`;
  }
}

// ============================================================
// 4. 즐겨찾기(Bookmarks) 동기화 및 렌더링
// ============================================================
async function loadBrowserBookmarks() {
  browserState.bookmarks = loadLocalCache(BROWSER_BM_CACHE_KEY, []);
  renderBrowserBookmarks();
  try {
    const res = await fetch(`${GAS_WEB_APP_URL}?action=bookmarks`);
    const json = await res.json();
    if (json.status === 'success' && Array.isArray(json.bookmarks)) {
      browserState.bookmarks = json.bookmarks;
      saveLocalCache(BROWSER_BM_CACHE_KEY, browserState.bookmarks);
      renderBrowserBookmarks();
    }
  } catch {}
}

function renderBrowserBookmarks() {
  const listEl = document.getElementById('br-bm-list');
  const countEl = document.getElementById('br-bm-count');
  if (!listEl) return;

  const filtered = browserState.bookmarks.filter(bm =>
    browserState.bmFilter === 'ALL' ? true : bm.category === browserState.bmFilter
  );

  if (countEl) countEl.textContent = `${filtered.length}건`;

  if (!filtered.length) {
    listEl.innerHTML = `<div style="font-size:0.75rem; color:#555; padding:8px;">저장된 즐겨찾기가 없습니다.</div>`;
    return;
  }

  listEl.innerHTML = filtered.map(bm => `
    <div style="background:#fff; border:1.5px solid #111; padding:5px 7px; font-size:0.74rem;">
      <div style="font-weight:900; color:#000080; margin-bottom:2px;">[${esc(bm.category)}] ${esc(bm.title)}</div>
      <div style="display:flex; justify-content:space-between; gap:4px; margin-top:4px;">
        <button type="button" class="btn95 yellow sm" data-bm-visit="${esc(bm.url)}" style="padding:1px 6px; font-size:0.68rem; flex:1;">열기</button>
        <button type="button" class="btn95 sm" data-bm-del="${esc(bm.id)}" style="padding:1px 6px; font-size:0.68rem;">삭제</button>
      </div>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-bm-visit]').forEach(btn => {
    btn.addEventListener('click', () => {
      playRetroTone('click');
      navigateVirtualBrowser(btn.dataset.bmVisit, true);
    });
  });

  listEl.querySelectorAll('[data-bm-del]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.bmDel;
      browserState.bookmarks = browserState.bookmarks.filter(x => x.id !== id);
      saveLocalCache(BROWSER_BM_CACHE_KEY, browserState.bookmarks);
      renderBrowserBookmarks();
      playRetroTone('close');
      try {
        await fetch(GAS_WEB_APP_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'delete_bookmark', id })
        });
      } catch {}
    });
  });
}

window.openVirtualBrowser = openVirtualBrowser;
window.openVirtualBrowserWithQuery = openVirtualBrowserWithQuery;
window.openBusanInterviewInBrowser = openBusanInterviewInBrowser;
window.openDisplayPropsWindow = openDisplayPropsWindow;
window.setBrowserZoom = setBrowserZoom;
window.loadOsPrefs = loadOsPrefs;
window.saveOsPrefs = saveOsPrefs;
window.applyOsPrefsToDom = applyOsPrefsToDom;

document.addEventListener('DOMContentLoaded', () => {
  initOsWallpaperAndCrt();
  loadBrowserBookmarks();
});
