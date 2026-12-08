// ============================================================
// MY-ARCHIVE 95 OS — Tutorial & Achievements Controller
// Step-by-Step Onboarding Checklist + Achievement Unlocks + Toast
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.tutorialAchievements = 'v2026.12.08-tutorial-ach-hide-done';

  const STORAGE_KEY = 'myarchive95_tutorial_ach_v1';

  const TUTORIAL_STEPS = [
    {
      id: 'step-open-app',
      title: '첫 OS 앱 창 열기',
      desc: '아카이브, 브라우저, 주크박스 또는 STONKS95 앱 창을 한 번 열어보세요.'
    },
    {
      id: 'step-try-widget',
      title: '플로팅 Win95 위젯 활용하기',
      desc: 'CD Player, Clock, Calendar, Mood Music 또는 면접 위젯을 열어보세요.'
    },
    {
      id: 'step-first-trade',
      title: 'STONKS95 모의투자 체험하기',
      desc: '시세 변동이나 매수/매도 주문을 한 번 실행해 보세요.'
    },
    {
      id: 'step-explore-archive',
      title: '아카이브/음악 데이터 탐색하기',
      desc: '트랙 동기화나 아카이브 항목 열람을 진행해 보세요.'
    }
  ];

  const ACHIEVEMENTS = [
    {
      id: 'ach-first-boot',
      title: '부팅 완료 (FIRST BOOT)',
      desc: 'MY-ARCHIVE 95 OS 튜토리얼 시스템을 활성화했습니다.',
      badge: 'BOOT'
    },
    {
      id: 'ach-window-hopper',
      title: '멀티태스킹 95',
      desc: '서로 다른 앱 창을 3회 이상 열었습니다.',
      badge: 'WIN95'
    },
    {
      id: 'ach-widget-master',
      title: '데스크톱 위제터',
      desc: '플로팅 위젯을 열거나 음악 재생/추천 기능을 사용했습니다.',
      badge: 'WIDGET'
    },
    {
      id: 'ach-stonks-trader',
      title: '첫 체결의 짜릿함',
      desc: 'STONKS95에서 매수 또는 매도 주문을 체결했습니다.',
      badge: 'STONKS'
    },
    {
      id: 'ach-tutorial-clear',
      title: '95 OS 마스터',
      desc: '모든 온보딩 튜토리얼 단계를 완료했습니다.',
      badge: 'MASTER'
    }
  ];

  function createInitialState() {
    return {
      completedSteps: {},
      unlockedAchievements: { 'ach-first-boot': true },
      stats: {
        windowOpens: 0,
        widgetOpens: 0,
        tradeOrders: 0,
        marketTicks: 0
      },
      dismissedGuide: false
    };
  }

  let state = loadState();
  let toastTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      return {
        completedSteps: parsed.completedSteps || {},
        unlockedAchievements: {
          'ach-first-boot': true,
          ...(parsed.unlockedAchievements || {})
        },
        stats: {
          windowOpens: 0,
          widgetOpens: 0,
          tradeOrders: 0,
          marketTicks: 0,
          ...(parsed.stats || {})
        },
        dismissedGuide: Boolean(parsed.dismissedGuide)
      };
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

  function beep(type = 'open') {
    if (typeof window.playRetroTone === 'function') {
      window.playRetroTone(type);
    }
  }

  function ensureStyles() {
    if (document.getElementById('tut95-style')) return;
    const parent = document.head || document.documentElement;
    if (!parent) return;

    const style = document.createElement('style');
    style.id = 'tut95-style';
    style.textContent = `
      .t95-toast {
        position: fixed;
        right: 16px;
        bottom: 52px;
        z-index: 9999;
        max-width: 320px;
        background: #c0c0c0;
        color: #111111;
        border-top: 2px solid #ffffff;
        border-left: 2px solid #ffffff;
        border-right: 2px solid #111111;
        border-bottom: 2px solid #111111;
        box-shadow: 3px 3px 0 rgba(17, 17, 17, 0.85);
        padding: 8px 10px;
        font-family: 'Pretendard Variable', Pretendard, 'Consolas', sans-serif;
        font-size: 0.78rem;
        display: none;
      }
      .t95-toast.show { display: block; }
      .t95-toast-head {
        background: #000080;
        color: #ffd83b;
        font-family: 'Consolas', monospace;
        font-size: 0.7rem;
        font-weight: 900;
        padding: 2px 6px;
        margin-bottom: 5px;
      }
      .t95-panel {
        background: #c0c0c0;
        color: #111111;
        padding: 8px;
        font-family: 'Pretendard Variable', Pretendard, 'Consolas', sans-serif;
        font-size: 0.78rem;
        box-sizing: border-box;
      }
      .t95-box {
        background: #fffdf2;
        border: 2px solid #111111;
        padding: 8px;
        margin-bottom: 8px;
      }
      .t95-item {
        display: flex;
        align-items: flex-start;
        gap: 6px;
        padding: 5px 4px;
        border-bottom: 1px dotted #888888;
      }
      .t95-item:last-child { border-bottom: 0; }
      .t95-item.done { opacity: 0.72; }
      .t95-empty {
        padding: 6px 4px;
        color: #006600;
        font-weight: 800;
        font-size: 0.75rem;
      }
      .t95-badge {
        font-family: 'Consolas', monospace;
        font-size: 0.68rem;
        font-weight: 900;
        padding: 1px 5px;
        background: #000080;
        color: #ffd83b;
        flex-shrink: 0;
      }
      .t95-badge.locked {
        background: #808080;
        color: #eeeeee;
      }
      .t95-btn {
        min-height: 30px;
        padding: 3px 9px;
        background: #c0c0c0;
        color: #111111;
        border-top: 2px solid #ffffff;
        border-left: 2px solid #ffffff;
        border-right: 2px solid #111111;
        border-bottom: 2px solid #111111;
        font-size: 0.74rem;
        font-weight: 900;
        cursor: pointer;
        touch-action: manipulation;
      }
      .t95-btn:active {
        border-top: 2px solid #111111;
        border-left: 2px solid #111111;
        border-right: 2px solid #ffffff;
        border-bottom: 2px solid #ffffff;
      }
    `;
    parent.appendChild(style);
  }

  function showToast(title, message) {
    ensureStyles();
    let toast = document.getElementById('t95-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 't95-toast';
      toast.className = 't95-toast';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `
      <div class="t95-toast-head">${safeEsc(title)}</div>
      <div style="font-weight:800;line-height:1.35;">${safeEsc(message)}</div>
    `;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  function unlockAchievement(achId) {
    const def = ACHIEVEMENTS.find(a => a.id === achId);
    if (!def || state.unlockedAchievements[achId]) return;

    state.unlockedAchievements[achId] = true;
    saveState();
    beep('open');
    showToast(`ACHIEVEMENT UNLOCKED · ${def.badge}`, `${def.title} — ${def.desc}`);
    renderPanel();
    emitEvent('achievement', def);
  }

  function completeStep(stepId) {
    const step = TUTORIAL_STEPS.find(s => s.id === stepId);
    if (!step || state.completedSteps[stepId]) return;

    state.completedSteps[stepId] = true;
    saveState();
    showToast('TUTORIAL STEP CLEAR', `${step.title} 완료!`);

    if (TUTORIAL_STEPS.every(s => Boolean(state.completedSteps[s.id]))) {
      unlockAchievement('ach-tutorial-clear');
    }
    renderPanel();
    emitEvent('step-complete', step);
  }

  function recordWindowOpen(winId) {
    state.stats.windowOpens += 1;
    saveState();
    completeStep('step-open-app');
    if (state.stats.windowOpens >= 3) {
      unlockAchievement('ach-window-hopper');
    }
    if (winId === 'win-stonks') {
      completeStep('step-first-trade');
    }
  }

  function recordWidgetUse() {
    state.stats.widgetOpens += 1;
    saveState();
    completeStep('step-try-widget');
    unlockAchievement('ach-widget-master');
  }

  function emitEvent(type, detail) {
    try {
      window.dispatchEvent(new CustomEvent('tutorial:update', { detail: { type, detail } }));
    } catch {}
  }

  function wrapOpenWindowIfReady() {
    if (typeof window.openWindow === 'function' && !window.openWindow.__tutWrapped) {
      const origOpenWindow = window.openWindow;
      const wrapped = function (winId, ...args) {
        recordWindowOpen(winId);
        return origOpenWindow.apply(this, [winId, ...args]);
      };
      wrapped.__tutWrapped = true;
      window.openWindow = wrapped;
    }
  }

  function bindSystemHooks() {
    if (window.__tut95HooksBound) return;
    window.__tut95HooksBound = true;

    wrapOpenWindowIfReady();

    const targetBody = document.body || document.documentElement;
    if (targetBody && typeof MutationObserver === 'function') {
      const observer = new MutationObserver(mutations => {
        wrapOpenWindowIfReady();
        for (const m of mutations) {
          for (const node of m.addedNodes || []) {
            if (node.nodeType === 1 && node.classList?.contains('w95-widget')) {
              recordWidgetUse();
            }
          }
        }
      });
      observer.observe(targetBody, { childList: true, subtree: true });
    }

    window.addEventListener('stonks:update', e => {
      const action = e?.detail?.action;
      if (action === 'order') {
        state.stats.tradeOrders += 1;
        saveState();
        completeStep('step-first-trade');
        unlockAchievement('ach-stonks-trader');
      } else if (action === 'tick') {
        state.stats.marketTicks += 1;
        saveState();
        if (state.stats.marketTicks >= 2) {
          completeStep('step-first-trade');
        }
      }
    });

    window.addEventListener('jukebox:sync', () => {
      completeStep('step-explore-archive');
      unlockAchievement('ach-widget-master');
    });

    window.addEventListener('widgets:playback', () => {
      completeStep('step-try-widget');
      completeStep('step-explore-archive');
      unlockAchievement('ach-widget-master');
    });
  }

  function renderPanel(targetContainer) {
    ensureStyles();
    const container =
      targetContainer ||
      document.getElementById('tutorial95-app-mount') ||
      document.querySelector('[data-app="tutorial-achievements"]');
    if (!container) return;

    const remainingSteps = TUTORIAL_STEPS.filter(s => !state.completedSteps[s.id]);
    const doneCount = TUTORIAL_STEPS.length - remainingSteps.length;
    const achCount = ACHIEVEMENTS.filter(a => Boolean(state.unlockedAchievements[a.id])).length;

    container.innerHTML = `
      <div class="t95-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
          <strong>TUTORIAL & ACHIEVEMENTS 95</strong>
          <span style="font-family:'Consolas',monospace;font-size:0.72rem;font-weight:900;">
            STEP ${doneCount}/${TUTORIAL_STEPS.length} · ACH ${achCount}/${ACHIEVEMENTS.length}
          </span>
        </div>

        <div class="t95-box">
          <div style="font-weight:900;margin-bottom:4px;">[남은 온보딩 튜토리얼]</div>
          ${
            remainingSteps.length > 0
              ? remainingSteps
                  .map(
                    st => `
                      <div class="t95-item">
                        <span>☐</span>
                        <div style="flex:1;">
                          <div style="font-weight:900;">${safeEsc(st.title)}</div>
                          <div style="font-size:0.72rem;color:#444;">${safeEsc(st.desc)}</div>
                        </div>
                        <button type="button" class="t95-btn" data-tut-done="${safeEsc(
                          st.id
                        )}">완료체크</button>
                      </div>
                    `
                  )
                  .join('')
              : `<div class="t95-empty">✔ 모든 온보딩 튜토리얼 단계를 완료했습니다.</div>`
          }
        </div>

        <div class="t95-box">
          <div style="font-weight:900;margin-bottom:4px;">[해금 업적 목록]</div>
          ${ACHIEVEMENTS.map(ach => {
            const unlocked = Boolean(state.unlockedAchievements[ach.id]);
            return `
              <div class="t95-item ${unlocked ? '' : 'done'}">
                <span class="t95-badge ${unlocked ? '' : 'locked'}">${safeEsc(ach.badge)}</span>
                <div style="flex:1;">
                  <div style="font-weight:900;">${
                    unlocked ? safeEsc(ach.title) : '??? (미해금 업적)'
                  }</div>
                  <div style="font-size:0.72rem;color:#444;">${
                    unlocked ? safeEsc(ach.desc) : '조건을 달성하면 공개됩니다.'
                  }</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div style="display:flex;justify-content:flex-end;gap:6px;">
          <button type="button" class="t95-btn" id="t95-reset-btn">진행도 초기화</button>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-tut-done]').forEach(btn => {
      btn.addEventListener('click', () => {
        completeStep(btn.dataset.tutDone);
      });
    });

    container.querySelector('#t95-reset-btn')?.addEventListener('click', () => {
      state = createInitialState();
      saveState();
      renderPanel(container);
      showToast('RESET', '튜토리얼 및 업적 진행도가 초기화되었습니다.');
    });
  }

  function openTutorialWindow() {
    if (typeof window.openWindow === 'function') {
      wrapOpenWindowIfReady();
      window.openWindow('win-tutorial');
    } else {
      document.getElementById('win-tutorial')?.classList.add('open', 'focused');
      recordWindowOpen('win-tutorial');
    }
    renderPanel();
  }

  function initTutorialModule() {
    bindSystemHooks();
    renderPanel();
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initTutorialModule, { once: true });
  } else {
    initTutorialModule();
  }

  window.TutorialAchievements95 = {
    open: openTutorialWindow,
    render: renderPanel,
    completeStep,
    unlockAchievement,
    recordWindowOpen,
    recordWidgetUse,
    showToast,
    getState: () => JSON.parse(JSON.stringify(state))
  };
})();
