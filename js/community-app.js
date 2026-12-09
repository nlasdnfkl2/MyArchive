// ============================================================
// MY-ARCHIVE 95 OS — Community SNS Feed & Global Statistics
// (COMMUNITY95.EXE) — Win95 + Low-Poly UI & Unified Points Edition
// ============================================================

window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
window.__MOD_VERSIONS.communityApp = 'v2026.12.09-win95-poly-points';

const COMM_POINT_REWARDS = {
  LIKE: 5,
  COMMENT: 15,
  SCRAP: 10
};
const COMM_LIKE_REWARD_KEY = 'myarchive95_comm_like_rewards_v1';

const communityState = {
  catFilter: 'ALL',
  authorFilter: 'ALL',
  minRating: 0,
  sortBy: 'latest', // 'latest' | 'likes' | 'rating'
  keyword: '',
  showStats: true,
  isBusy: false,
  likes: {},    // { archiveId: [username, ...] }
  comments: {}, // { archiveId: [{ id, createdAt, author, content }] }
  openComments: {}
};

let commCatChart = null;
let commMonthChart = null;

function isGuestCommunityUser(me) {
  if (!me) return true;
  const role = String(me.role || '').trim().toLowerCase();
  const uname = String(me.username || '').trim();
  return role === 'public' || uname === '' || uname === '공용';
}

function getCommunityUserPointsDisplay(me) {
  if (isGuestCommunityUser(me)) return '비로그인(미적립)';
  const raw =
    typeof window.getUserPoints === 'function'
      ? window.getUserPoints(me.username)
      : Number(me.points ?? 10000);
  const val = Math.round((Number(raw) || 0) * 100) / 100;
  const formatted =
    Math.abs(val - Math.round(val)) >= 0.005
      ? val.toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : Math.round(val).toLocaleString('ko-KR');
  return `${formatted} pt`;
}

function hasClaimedCommLikeReward(username, archiveId) {
  try {
    const map = JSON.parse(localStorage.getItem(COMM_LIKE_REWARD_KEY) || '{}');
    return Boolean(map[`${username}::${archiveId}`]);
  } catch {
    return false;
  }
}

function markClaimedCommLikeReward(username, archiveId) {
  try {
    const map = JSON.parse(localStorage.getItem(COMM_LIKE_REWARD_KEY) || '{}');
    map[`${username}::${archiveId}`] = true;
    localStorage.setItem(COMM_LIKE_REWARD_KEY, JSON.stringify(map));
  } catch {}
}

function grantCommunityActivityPoints(me, amount, reason) {
  if (isGuestCommunityUser(me)) return null;
  if (typeof window.awardArchivePoints !== 'function') return null;
  return window.awardArchivePoints(amount, reason, me.username);
}

function injectWin95PolyCommunityStyles() {
  if (document.getElementById('win95-poly-community-style')) return;
  const style = document.createElement('style');
  style.id = 'win95-poly-community-style';
  style.textContent = `
    #win-community .comm95-wrap {
      font-family: "DungGeunMo", "Galmuri11", "Fixedsys", monospace;
      color: #111111;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    #win-community .comm95-poly-banner {
      background: linear-gradient(135deg, #d8d8d8 0%, #c0c0c0 55%, #a8a8a8 100%);
      border-top: 2px solid #ffffff;
      border-left: 2px solid #ffffff;
      border-right: 2px solid #404040;
      border-bottom: 2px solid #404040;
      box-shadow: 3px 3px 0 #111111;
      padding: 8px 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    #win-community .comm95-poly-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      background: #000080;
      color: #ffffff;
      border-top: 2px solid #6699ff;
      border-left: 2px solid #6699ff;
      border-right: 2px solid #000033;
      border-bottom: 2px solid #000033;
      box-shadow: 2px 2px 0 #111111;
      padding: 2px 7px;
      font-size: 0.7rem;
      font-weight: 900;
      letter-spacing: 0.03em;
    }
    #win-community .comm95-pt-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: #ffd83b;
      color: #111111;
      border: 2px solid #111111;
      box-shadow: 2px 2px 0 #111111;
      padding: 2px 7px;
      font-size: 0.72rem;
      font-weight: 900;
    }
    #win-community .comm95-poly-kpi {
      border-top: 2px solid #ffffff;
      border-left: 2px solid #ffffff;
      border-right: 2px solid #404040;
      border-bottom: 2px solid #404040;
      box-shadow: 3px 3px 0 #111111;
      clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%);
    }
    #win-community .sns-post-card {
      background: #dfdfdf;
      border-top: 2px solid #ffffff;
      border-left: 2px solid #ffffff;
      border-right: 2px solid #404040;
      border-bottom: 2px solid #404040;
      box-shadow: 3px 3px 0 #111111;
      padding: 8px;
    }
    #win-community .sns-post-header {
      background: linear-gradient(90deg, #000080 0%, #10489e 70%, #3a7bd5 100%);
      color: #ffffff;
      padding: 4px 8px;
      margin-bottom: 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    #win-community .sns-post-header .comm95-submeta {
      color: #d8ecff !important;
    }
    #win-community .sns-post-body {
      background: #f4f4f4;
      border-top: 2px solid #707070;
      border-left: 2px solid #707070;
      border-right: 2px solid #ffffff;
      border-bottom: 2px solid #ffffff;
      padding: 8px;
      display: flex;
      gap: 10px;
      align-items: flex-start;
    }
    #win-community .sns-post-cover {
      border: 2px solid #111111;
      box-shadow: 2px 2px 0 #808080;
      image-rendering: pixelated;
    }
    #win-community .sns-post-actions {
      margin-top: 8px;
      padding-top: 6px;
      border-top: 1px solid #808080;
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      align-items: center;
    }
    #win-community .sns-cmt-drawer {
      margin-top: 8px;
      padding: 8px;
      background: #d4d0c8;
      border-top: 2px solid #707070;
      border-left: 2px solid #707070;
      border-right: 2px solid #ffffff;
      border-bottom: 2px solid #ffffff;
    }
  `;
  document.head.appendChild(style);
}

function showCommunityLoadingOverlay(message = '중앙 전산실과 회선 연결 중입니다...') {
  communityState.isBusy = true;
  if (typeof setLoadingCursor === 'function') setLoadingCursor(true);
  if (typeof window.setArchiveSyncStatus === 'function') {
    window.setArchiveSyncStatus('syncing', '동기화 중');
  }

  const host = document.getElementById('win-community') || document.body;
  if (host && getComputedStyle(host).position === 'static') {
    host.style.position = 'relative';
  }

  let overlay = document.getElementById('comm-loading-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'comm-loading-overlay';
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-live', 'polite');
    overlay.style.cssText = `
      position: absolute;
      inset: 0;
      z-index: 9999;
      background: rgba(0, 0, 0, 0.38);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      cursor: wait;
    `;
    overlay.innerHTML = `
      <div style="
        background: #c0c0c0;
        border-top: 2px solid #ffffff;
        border-left: 2px solid #ffffff;
        border-right: 2px solid #404040;
        border-bottom: 2px solid #404040;
        box-shadow: 3px 3px 0 #111111;
        min-width: 240px;
        max-width: 360px;
      ">
        <div style="
          background: linear-gradient(90deg, #000080, #1084d0);
          color: #ffffff;
          padding: 4px 8px;
          font-size: 0.78rem;
          font-weight: 900;
          display: flex;
          align-items: center;
          gap: 6px;
        ">
          <span class="archive-sync-spin" style="color:#00ff00;">↻</span>
          <span>COMMUNITY95.EXE</span>
        </div>
        <div style="padding: 14px 16px; text-align: center;">
          <div id="comm-loading-text" style="font-size: 0.82rem; font-weight: 800; color: #111111; margin-bottom: 10px;">
            ${esc(message)}
          </div>
          <div style="height: 14px; background: #ffffff; border-top: 2px solid #707070; border-left: 2px solid #707070; border-right: 2px solid #ffffff; border-bottom: 2px solid #ffffff; overflow: hidden;">
            <div class="archive-sync-spin" style="width: 100%; height: 100%; background: repeating-linear-gradient(90deg, #000080 0 10px, #48dbfb 10px 20px);"></div>
          </div>
        </div>
      </div>
    `;
    host.appendChild(overlay);
  } else {
    const txt = overlay.querySelector('#comm-loading-text');
    if (txt) txt.textContent = message;
    overlay.style.display = 'flex';
  }
}

function hideCommunityLoadingOverlay() {
  communityState.isBusy = false;
  if (typeof setLoadingCursor === 'function') setLoadingCursor(false);
  const overlay = document.getElementById('comm-loading-overlay');
  if (overlay) {
    overlay.style.display = 'none';
  }
}

async function runCommunityServerAction(loadingText, requestFn) {
  if (communityState.isBusy) return null;
  showCommunityLoadingOverlay(loadingText);
  try {
    const result = await requestFn();
    if (typeof window.setArchiveSyncStatus === 'function') {
      window.setArchiveSyncStatus('done', '동기화 완료');
    }
    return result;
  } catch (err) {
    if (typeof window.setArchiveSyncStatus === 'function') {
      window.setArchiveSyncStatus('error', '동기화 실패');
    }
    throw err;
  } finally {
    hideCommunityLoadingOverlay();
  }
}

function openCommunityBoard() {
  injectWin95PolyCommunityStyles();
  openWindow('win-community');
  if (!Array.isArray(archiveItems) || archiveItems.length === 0) {
    if (typeof loadArchiveData === 'function') loadArchiveData(false);
  }
  loadCommunityInteractions();
  renderCommunityBoard();
}

async function loadCommunityInteractions() {
  try {
    const res = await fetch(`${GAS_WEB_APP_URL}?action=feed_interactions`);
    const json = await res.json();
    if (json.status === 'success') {
      communityState.likes = json.likes || {};
      communityState.comments = json.comments || {};
      renderCommunityBoard();
    }
  } catch {}
}

function getSharedFeedItems() {
  const all = Array.isArray(archiveItems) ? archiveItems : [];
  return all.filter(it => String(it.shared || 'Y').toUpperCase() !== 'N');
}

function renderCommunityBoard() {
  injectWin95PolyCommunityStyles();
  const body = document.getElementById('community-app-body');
  if (!body) return;

  const activeEl = document.activeElement;
  const isSearchFocused = activeEl && activeEl.id === 'comm-search-kw';
  const selStart = isSearchFocused ? activeEl.selectionStart : null;
  const selEnd = isSearchFocused ? activeEl.selectionEnd : null;

  const sharedAll = getSharedFeedItems();
  const me = typeof getCurrentUser === 'function'
    ? getCurrentUser()
    : { username: '문태양', role: 'owner', avatar: 'USER' };

  const authors = Array.from(new Set(sharedAll.map(i => i.owner || '문태양')));

  let filtered = sharedAll.filter(item => {
    if (communityState.catFilter !== 'ALL' && item.category !== communityState.catFilter) return false;
    if (communityState.authorFilter !== 'ALL' && (item.owner || '문태양') !== communityState.authorFilter) return false;
    if (Number(item.rating) < communityState.minRating) return false;
    if (communityState.keyword) {
      const hay = `${item.title} ${item.creator} ${item.genre} ${item.review} ${item.owner}`.toLowerCase();
      if (!hay.includes(communityState.keyword.toLowerCase())) return false;
    }
    return true;
  });

  if (communityState.sortBy === 'likes') {
    filtered = [...filtered].sort((a, b) => ((communityState.likes[b.id] || []).length) - ((communityState.likes[a.id] || []).length));
  } else if (communityState.sortBy === 'rating') {
    filtered = [...filtered].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
  }

  const totalShared = sharedAll.length;
  const avgRating = totalShared > 0
    ? (sharedAll.reduce((s, c) => s + (Number(c.rating) || 0), 0) / totalShared).toFixed(1)
    : '0.0';
  const catCount = {};
  const authorCount = {};
  sharedAll.forEach(i => {
    catCount[i.category] = (catCount[i.category] || 0) + 1;
    const ow = i.owner || '문태양';
    authorCount[ow] = (authorCount[ow] || 0) + 1;
  });
  const topCat = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0] || ['-', 0];
  const topAuthors = Object.entries(authorCount).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const roleLabel = isAdminUser(me) ? '시스템 관리자' : (me.role === 'public' ? '공용 단말 계정' : '개인 회원 계정');
  const userPtsLabel = getCommunityUserPointsDisplay(me);

  body.innerHTML = `
    <div class="comm95-wrap">
      <div class="comm95-poly-banner">
        <div style="display:flex; align-items:center; gap:10px;">
          <div class="sns-avatar-box">${typeof renderPixelAvatarHtml === 'function' ? renderPixelAvatarHtml(me.avatar, 24, me.role) : (me.role === 'public' ? PIXEL_ICONS.PUB_BADGE : PIXEL_ICONS.USER_BADGE)}</div>
          <div>
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:2px;">
              <span class="comm95-poly-chip">POLY-95</span>
              <span style="font-size:0.84rem; font-weight:900;">현재 접속: <span style="color:#000080;">${esc(me.username)}</span> (${roleLabel})</span>
              <span class="comm95-pt-chip" id="comm-user-points-chip">가용 포인트: ${esc(userPtsLabel)}</span>
            </div>
            <div style="font-size:0.75rem; color:#333; font-weight:700;">
              광장 게시판에 감상평을 등록하거나 타 회원의 자료를 스크랩하십시오. (의견 +${COMM_POINT_REWARDS.COMMENT}pt · 스크랩 +${COMM_POINT_REWARDS.SCRAP}pt · 최초 추천 +${COMM_POINT_REWARDS.LIKE}pt)
            </div>
          </div>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn95 sm" id="btn-comm-toggle-stats">${communityState.showStats ? '통계 접기' : '통계 펼치기'}</button>
          <button type="button" class="btn95 yellow sm" id="btn-comm-write-post">+ 광장에 자료 올리기</button>
        </div>
      </div>

      <div id="comm-stats-panel" style="display:${communityState.showStats ? 'block' : 'none'};">
        <div class="kpi-grid" style="margin-bottom:10px;">
          <div class="kpi-card yellow comm95-poly-kpi">
            <div class="kpi-label">광장 공개 게시물</div>
            <div class="kpi-val">${totalShared}건</div>
            <div class="kpi-sub">참여 회원 ${authors.length}명</div>
          </div>
          <div class="kpi-card sky comm95-poly-kpi">
            <div class="kpi-label">광장 평균 평점</div>
            <div class="kpi-val">${avgRating}점</div>
            <div class="kpi-sub">공개 자료 전체 기준</div>
          </div>
          <div class="kpi-card green comm95-poly-kpi">
            <div class="kpi-label">최다 공개 매체</div>
            <div class="kpi-val">${esc(topCat[0])}</div>
            <div class="kpi-sub">${topCat[1]}건 등록됨</div>
          </div>
          <div class="kpi-card pink comm95-poly-kpi">
            <div class="kpi-label">최다 기고 회원</div>
            <div class="kpi-val" style="font-size:1rem;">${topAuthors[0] ? esc(topAuthors[0][0]) : '-'}</div>
            <div class="kpi-sub">${topAuthors[0] ? `${topAuthors[0][1]}건 기고` : '기록 없음'}</div>
          </div>
        </div>

        <div class="charts-grid" style="margin-bottom:4px;">
          <div class="sunken-box" style="box-shadow:2px 2px 0 #111111;">
            <div class="box-head"><span>매체 분포</span><span class="tag-mini">POLY-95</span></div>
            <div style="height:140px; position:relative;"><canvas id="comm-chart-cat"></canvas></div>
          </div>
          <div class="sunken-box" style="box-shadow:2px 2px 0 #111111;">
            <div class="box-head"><span>월별 공개 추이</span><span class="tag-mini">TREND-95</span></div>
            <div style="height:140px; position:relative;"><canvas id="comm-chart-month"></canvas></div>
          </div>
        </div>
      </div>

      <div class="toolbar-box" style="box-shadow:2px 2px 0 #111111;">
        <div class="pill-group">
          ${['ALL', '도서', '음악', '영상', '기타'].map(c => `
            <button type="button" class="pill-btn ${communityState.catFilter === c ? 'active' : ''}" data-comm-cat="${c}">${c === 'ALL' ? '전체 광장' : c}</button>
          `).join('')}
        </div>

        <div class="filter-controls" style="flex-wrap:wrap;">
          <select id="comm-filter-author" class="win95-select">
            <option value="ALL">모든 작성자 (${authors.length}명)</option>
            ${authors.map(a => `<option value="${esc(a)}" ${communityState.authorFilter === a ? 'selected' : ''}>@${esc(a)}</option>`).join('')}
          </select>
          <select id="comm-filter-rating" class="win95-select">
            <option value="0" ${communityState.minRating === 0 ? 'selected' : ''}>모든 평가 등급</option>
            <option value="5" ${communityState.minRating === 5 ? 'selected' : ''}>★★★★★ (5점)</option>
            <option value="4" ${communityState.minRating === 4 ? 'selected' : ''}>★★★★☆ (4점+)</option>
          </select>
          <select id="comm-sort-by" class="win95-select">
            <option value="latest" ${communityState.sortBy === 'latest' ? 'selected' : ''}>최신 등록순</option>
            <option value="likes" ${communityState.sortBy === 'likes' ? 'selected' : ''}>추천 인기순</option>
            <option value="rating" ${communityState.sortBy === 'rating' ? 'selected' : ''}>평점 높은순</option>
          </select>
          <input type="text" id="comm-search-kw" value="${esc(communityState.keyword)}" placeholder="작품명·작성자·감상평 검색..." />
        </div>
      </div>

      <div class="sns-feed-stream" style="display:flex; flex-direction:column; gap:12px;">
        ${filtered.length === 0 ? `
          <div class="sunken-box" style="text-align:center; padding:36px; font-weight:800; box-shadow:2px 2px 0 #111111;">
            조건에 일치하는 공개 게시물이 없습니다. 첫 번째 감상평을 등록해 보십시오.
          </div>
        ` : filtered.map(item => buildSnsFeedCardHtml(item, me)).join('')}
      </div>
    </div>
  `;

  bindCommunityBoardEvents(body);
  if (communityState.showStats) renderCommunityCharts(sharedAll);

  if (isSearchFocused) {
    const nextSearch = document.getElementById('comm-search-kw');
    if (nextSearch) {
      nextSearch.focus();
      if (selStart !== null && selEnd !== null) {
        nextSearch.setSelectionRange(selStart, selEnd);
      }
    }
  }
}

function buildSnsFeedCardHtml(item, me) {
  const likeUsers = communityState.likes[item.id] || [];
  const isLiked = likeUsers.includes(me.username);
  const cmtList = communityState.comments[item.id] || [];
  const isCmtOpen = Boolean(communityState.openComments[item.id]);
  const isPublicPost = isPublicArchiveItem(item);
  const deletable = canDeleteArchiveItem(item, me);
  const rVal = Math.max(1, Math.min(5, Number(item.rating) || 5));
  const stars = '★'.repeat(rVal) + '☆'.repeat(5 - rVal);
  const isGuest = isGuestCommunityUser(me);
  const canClaimLikePt = !isGuest && !isLiked && !hasClaimedCommLikeReward(me.username, item.id);

  return `
    <article class="sns-post-card" data-post-id="${esc(item.id)}">
      <div class="sns-post-header">
        <div style="display:flex; align-items:center; gap:8px;">
          <div class="sns-avatar-box">${isPublicPost ? PIXEL_ICONS.PUB_BADGE : PIXEL_ICONS.USER_BADGE}</div>
          <div>
            <div style="font-size:0.86rem; font-weight:900; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span>@${esc(item.owner || '문태양')}</span>
              <span class="sns-role-tag ${isPublicPost ? 'pub' : 'priv'}">${isPublicPost ? '공용 단말 게시물' : '개인 아카이브 공개'}</span>
            </div>
            <div class="comm95-submeta" style="font-size:0.72rem; font-weight:700;">감상일: ${esc(item.watchDate)} · 등록일: ${esc(item.createdAt || item.watchDate)}</div>
          </div>
        </div>
        <div style="display:flex; gap:5px; align-items:center;">
          <span class="tag-mini" style="background:#ffd83b; color:#111111;">${esc(item.category)}</span>
          <span class="tag-mini" style="background:#111111; color:#ffd83b;">${stars}</span>
        </div>
      </div>

      <div class="sns-post-body">
        <img class="sns-post-cover" src="${esc(item.coverUrl || FALLBACK_COVER)}" alt="${esc(item.title)}" onerror="this.onerror=null;this.src='${FALLBACK_COVER}';" />
        <div style="flex:1; min-width:0;">
          <h3 style="font-size:1.05rem; font-weight:900; margin-bottom:3px; color:#111111;">${esc(item.title)}</h3>
          <div style="font-size:0.78rem; font-weight:800; color:#000080; margin-bottom:8px;">${esc(item.creator)} · #${esc(item.genre || '일반')}</div>
          <p class="sns-post-review" style="color:#111111;">${esc(item.review)}</p>
          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:8px;">
            <button type="button" class="btn95 sm btn-sns-inspect" data-id="${esc(item.id)}">상세 열람</button>
            ${item.sourceUrl ? `<a class="btn95 sky sm" href="${esc(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">원본 자료실</a>` : ''}
            ${(item.owner || '') !== me.username ? `<button type="button" class="btn95 sm btn-sns-scrap" data-id="${esc(item.id)}">내 보관함 스크랩${!isGuest ? ` (+${COMM_POINT_REWARDS.SCRAP}pt)` : ''}</button>` : ''}
            ${deletable ? `<button type="button" class="btn95 sm btn-sns-delete-post" data-id="${esc(item.id)}" style="background:#c0c0c0; color:#800000; font-weight:900;">[DEL] 삭제</button>` : ''}
          </div>
        </div>
      </div>

      <div class="sns-post-actions">
        <button type="button" class="btn95 sm btn-sns-like ${isLiked ? 'pink' : ''}" data-id="${esc(item.id)}">
          ${isLiked ? '추천 취소' : '추천하기'} (${likeUsers.length})${canClaimLikePt ? ` [+${COMM_POINT_REWARDS.LIKE}pt]` : ''}
        </button>
        <button type="button" class="btn95 sm btn-sns-cmt-toggle" data-id="${esc(item.id)}">
          한줄 의견 (${cmtList.length})${!isGuest ? ` [+${COMM_POINT_REWARDS.COMMENT}pt]` : ''}
        </button>
      </div>

      <div class="sns-cmt-drawer" style="display:${isCmtOpen ? 'block' : 'none'};">
        <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:8px;">
          ${cmtList.length === 0
            ? '<div style="font-size:0.75rem; color:#444;">등록된 한줄 의견이 없습니다. 첫 의견을 남겨 보십시오.</div>'
            : cmtList.map(c => `
              <div style="background:#ffffff; border-top:2px solid #707070; border-left:2px solid #707070; border-right:2px solid #ffffff; border-bottom:2px solid #ffffff; padding:5px 8px; font-size:0.78rem; color:#111111;">
                <b>@${esc(c.author)}</b> <span style="color:#555; font-size:0.7rem;">(${esc(c.createdAt)})</span>: ${esc(c.content)}
              </div>
            `).join('')}
        </div>
        <form class="sns-cmt-form" data-id="${esc(item.id)}" style="display:flex; gap:6px;">
          <input type="text" class="sns-cmt-input" placeholder="${esc(me.username)} 계정으로 한줄 의견 입력..." style="flex:1;" required />
          <button type="submit" class="btn95 yellow sm">등록${!isGuest ? ` (+${COMM_POINT_REWARDS.COMMENT}pt)` : ''}</button>
        </form>
      </div>
    </article>
  `;
}

function renderCommunityCharts(items) {
  if (typeof Chart === 'undefined') return;
  const cats = ['도서', '음악', '영상', '기타'];
  const catVals = cats.map(c => items.filter(i => i.category === c).length);
  const c1 = document.getElementById('comm-chart-cat');
  if (c1) {
    if (commCatChart) commCatChart.destroy();
    commCatChart = new Chart(c1.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: cats,
        datasets: [{ data: catVals, backgroundColor: ['#ffd83b', '#48dbfb', '#ff4757', '#2ed573'], borderColor: '#111', borderWidth: 2 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { boxWidth: 11, color: '#111' } } } }
    });
  }

  const mMap = {};
  items.forEach(i => { const ym = (i.watchDate || '').slice(0, 7); if (ym) mMap[ym] = (mMap[ym] || 0) + 1; });
  const months = Object.keys(mMap).sort();
  const c2 = document.getElementById('comm-chart-month');
  if (c2) {
    if (commMonthChart) commMonthChart.destroy();
    commMonthChart = new Chart(c2.getContext('2d'), {
      type: 'bar',
      data: {
        labels: months.length ? months : ['기록 없음'],
        datasets: [{ data: months.length ? months.map(m => mMap[m]) : [0], backgroundColor: '#48dbfb', borderColor: '#111', borderWidth: 2 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1, color: '#111' } }, x: { ticks: { color: '#111' } } } }
    });
  }
}

function bindCommunityBoardEvents(body) {
  document.getElementById('btn-comm-toggle-stats')?.addEventListener('click', () => {
    communityState.showStats = !communityState.showStats;
    renderCommunityBoard();
  });

  document.getElementById('btn-comm-write-post')?.addEventListener('click', () => {
    if (typeof openRegisterModal === 'function') openRegisterModal(true);
  });

  body.querySelectorAll('[data-comm-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      communityState.catFilter = btn.dataset.commCat;
      renderCommunityBoard();
    });
  });

  document.getElementById('comm-filter-author')?.addEventListener('change', e => {
    communityState.authorFilter = e.target.value;
    renderCommunityBoard();
  });

  document.getElementById('comm-filter-rating')?.addEventListener('change', e => {
    communityState.minRating = Number(e.target.value) || 0;
    renderCommunityBoard();
  });

  document.getElementById('comm-sort-by')?.addEventListener('change', e => {
    communityState.sortBy = e.target.value;
    renderCommunityBoard();
  });

  document.getElementById('comm-search-kw')?.addEventListener('input', e => {
    communityState.keyword = e.target.value;
    renderCommunityBoard();
  });

  body.querySelectorAll('.btn-sns-inspect').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = archiveItems.find(x => x.id === btn.dataset.id);
      if (target && typeof spawnDetailWindow === 'function') spawnDetailWindow(target);
    });
  });

  body.querySelectorAll('.btn-sns-delete-post').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (communityState.isBusy) return;
      const target = archiveItems.find(x => x.id === btn.dataset.id);
      if (!target) return;

      if (!canDeleteArchiveItem(target)) {
        showWin95MessageBox(
          '삭제 권한 없음 — MY-ARCHIVE 95',
          isPublicArchiveItem(target)
            ? '공용 단말기 게시물은 시스템 관리자 계정으로만 삭제할 수 있습니다.'
            : '게시물 삭제는 작성자 본인 또는 시스템 관리자 계정만 수행할 수 있습니다.',
          'boom'
        );
        return;
      }

      const me = typeof getCurrentUser === 'function' ? getCurrentUser() : { username: '', role: '' };
      await runCommunityServerAction('전산 원장에서 게시물을 삭제하는 중입니다...', async () => {
        try {
          const res = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              action: 'delete',
              id: target.id,
              requester: me.username,
              requesterRole: me.role
            })
          });
          const json = await res.json();
          if (json.status === 'success') {
            playRetroTone('boom');
            archiveItems = archiveItems.filter(x => x.id !== target.id);
            saveLocalCache(STORAGE_KEYS.ARCHIVE, archiveItems);
            refreshAllViews();
          } else {
            showWin95MessageBox('삭제 거부 — MY-ARCHIVE 95', json.message || '삭제 처리 중 전산 오류가 발생했습니다.', 'boom');
          }
        } catch {
          showWin95MessageBox('통신 오류 — MY-ARCHIVE 95', '중앙 전산실과 통신하는 중 회선 오류가 발생했습니다.', 'boom');
        }
      });
    });
  });

  body.querySelectorAll('.btn-sns-like').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (communityState.isBusy) return;
      const arcId = btn.dataset.id;
      const me = getCurrentUser();
      playRetroTone('click');
      await runCommunityServerAction('추천 상태를 전산 원장에 반영하는 중입니다...', async () => {
        try {
          const res = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'toggle_like', archiveId: arcId, author: me.username })
          });
          const json = await res.json();
          if (json.status === 'success') {
            communityState.likes = json.likes || {};
            communityState.comments = json.comments || {};
            const nowLiked = (communityState.likes[arcId] || []).includes(me.username);
            if (nowLiked && !isGuestCommunityUser(me) && !hasClaimedCommLikeReward(me.username, arcId)) {
              markClaimedCommLikeReward(me.username, arcId);
              grantCommunityActivityPoints(me, COMM_POINT_REWARDS.LIKE, '광장 게시물 추천');
            }
            renderCommunityBoard();
          }
        } catch {}
      });
    });
  });

  body.querySelectorAll('.btn-sns-cmt-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const arcId = btn.dataset.id;
      communityState.openComments[arcId] = !communityState.openComments[arcId];
      renderCommunityBoard();
    });
  });

  body.querySelectorAll('.sns-cmt-form').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (communityState.isBusy) return;
      const arcId = form.dataset.id;
      const inp = form.querySelector('.sns-cmt-input');
      const text = (inp?.value || '').trim();
      if (!text) return;
      const me = getCurrentUser();
      await runCommunityServerAction('한줄 의견을 전산 원장에 등록하는 중입니다...', async () => {
        try {
          const res = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'add_comment', archiveId: arcId, author: me.username, content: text })
          });
          const json = await res.json();
          if (json.status === 'success') {
            playRetroTone('open');
            communityState.openComments[arcId] = true;
            communityState.likes = json.likes || {};
            communityState.comments = json.comments || {};
            grantCommunityActivityPoints(me, COMM_POINT_REWARDS.COMMENT, '광장 한줄 의견 등록');
            renderCommunityBoard();
          }
        } catch {}
      });
    });
  });

  body.querySelectorAll('.btn-sns-scrap').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (communityState.isBusy) return;
      const src = archiveItems.find(x => x.id === btn.dataset.id);
      const me = getCurrentUser();
      if (!src) return;
      await runCommunityServerAction('개인 보관함으로 자료를 스크랩하는 중입니다...', async () => {
        const res = await fetch(GAS_WEB_APP_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'create',
            category: src.category,
            title: src.title,
            creator: src.creator,
            genre: src.genre,
            rating: src.rating,
            watchDate: normalizeDateString(''),
            review: `[스크랩 @${src.owner}] ${src.review}`,
            coverUrl: src.coverUrl,
            sourceUrl: src.sourceUrl,
            owner: me.username,
            shared: 'N'
          })
        });
        const json = await res.json();
        if (json.status === 'success' && json.item) {
          archiveItems.unshift(json.item);
          saveLocalCache(STORAGE_KEYS.ARCHIVE, archiveItems);
          const rewardRes = grantCommunityActivityPoints(me, COMM_POINT_REWARDS.SCRAP, '광장 자료 스크랩');
          const rewardNote = rewardRes?.ok
            ? `\n(통합 포인트 +${COMM_POINT_REWARDS.SCRAP} pt 적립 완료 · 현재 잔액: ${getCommunityUserPointsDisplay(me)})`
            : '';
          refreshAllViews();
          showWin95MessageBox(
            '스크랩 완료 — MY-ARCHIVE 95',
            `「${src.title}」 자료가 ${me.username}님의 개인 보관함에 저장되었습니다.${rewardNote}`,
            'open'
          );
        } else {
          showWin95MessageBox('스크랩 안내 — MY-ARCHIVE 95', json.message || '이미 개인 보관함에 등록된 자료입니다.', 'boom');
        }
      });
    });
  });
}

window.openCommunityBoard = openCommunityBoard;
window.renderCommunityBoard = renderCommunityBoard;

document.addEventListener('DOMContentLoaded', () => {
  window.addEventListener('window:opened', ev => {
    if (ev.detail && ev.detail.id === 'win-community') {
      loadCommunityInteractions();
      renderCommunityBoard();
    }
  });

  window.addEventListener('points:updated', () => {
    const win = document.getElementById('win-community');
    if (win && win.classList.contains('open')) {
      const chip = document.getElementById('comm-user-points-chip');
      const me = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
      if (chip && me) {
        chip.textContent = `가용 포인트: ${getCommunityUserPointsDisplay(me)}`;
      }
    }
  });
});
