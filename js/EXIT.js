// ============================================================
// MY-ARCHIVE 95 OS — EXIT 비상구: 네오 브루탈리즘 도서관 관리자 시선 월드
// File: exit-librarian-world.js
// Flow: Bottom-Right EXIT Icon -> Neo-Brutalist Librarian 3D World
//       (Mouse Move + Drag Look) -> Click CRT Monitor -> Return to OS
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.exitLibrarianWorld = 'v2026.11.30-neobrutalist-librarian-cam';

  const EXIT_ICON_ID = 'myarchive95-exit-emergency-icon';
  const EXIT_STAGE_ID = 'myarchive95-exit-librarian-stage';
  const EXIT_STYLE_ID = 'myarchive95-exit-librarian-style';

  let __threePromise = null;
  let __activeSession = null;

  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (__threePromise) return __threePromise;
    __threePromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
      s.async = true;
      s.onload = () => (window.THREE ? resolve(window.THREE) : reject(new Error('THREE load failed')));
      s.onerror = () => reject(new Error('THREE network error'));
      document.head.appendChild(s);
    });
    return __threePromise;
  }

  function injectExitStyles() {
    if (document.getElementById(EXIT_STYLE_ID)) return;
    const parent = document.head || document.documentElement;
    if (!parent) return;

    const style = document.createElement('style');
    style.id = EXIT_STYLE_ID;
    style.textContent = `
      #${EXIT_ICON_ID} {
        position: fixed;
        right: 10px;
        bottom: 44px;
        z-index: 9500;
        width: 64px;
        padding: 5px 4px 4px;
        background: #ffe600;
        color: #111111;
        border: 3px solid #111111;
        box-shadow: 4px 4px 0 #111111;
        font-family: "DungGeunMo", "Galmuri11", "Fixedsys", monospace;
        font-size: 11px;
        font-weight: 900;
        letter-spacing: 0.04em;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        cursor: pointer;
        user-select: none;
        transition: transform 0.08s steps(2), box-shadow 0.08s steps(2), background 0.12s steps(2);
      }
      #${EXIT_ICON_ID}:hover {
        background: #39ff14;
        transform: translate(-1px, -1px);
        box-shadow: 5px 5px 0 #111111;
      }
      #${EXIT_ICON_ID}:active {
        transform: translate(3px, 3px);
        box-shadow: 1px 1px 0 #111111;
      }
      #${EXIT_ICON_ID}.is-hidden-in-world {
        display: none !important;
      }
      @media (max-width: 768px) {
        #${EXIT_ICON_ID} {
          right: 8px;
          bottom: 54px;
          width: 56px;
          font-size: 10px;
        }
      }

      #${EXIT_STAGE_ID} {
        position: fixed;
        inset: 0;
        z-index: 1000050;
        background: #ffdf00;
        overflow: hidden;
        user-select: none;
        font-family: "DungGeunMo", "Galmuri11", "Fixedsys", monospace;
        opacity: 0;
        transition: opacity 0.22s ease;
      }
      #${EXIT_STAGE_ID}.is-visible {
        opacity: 1;
      }
      #${EXIT_STAGE_ID} canvas {
        display: block;
        width: 100%;
        height: 100%;
        cursor: grab;
      }
      #${EXIT_STAGE_ID}.is-dragging canvas {
        cursor: grabbing;
      }
      #${EXIT_STAGE_ID}.is-hovering-monitor canvas {
        cursor: pointer;
      }

      .nb-lib-hud-top {
        position: fixed;
        top: 12px;
        left: 12px;
        right: 12px;
        z-index: 2;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 10px;
        flex-wrap: wrap;
        pointer-events: none;
      }
      .nb-lib-badge {
        background: #ffffff;
        color: #111111;
        border: 3px solid #111111;
        box-shadow: 5px 5px 0 #111111;
        padding: 7px 11px;
        font-size: 12px;
        font-weight: 900;
        line-height: 1.35;
        pointer-events: auto;
      }
      .nb-lib-badge--hot {
        background: #ff2a85;
        color: #ffffff;
      }
      .nb-lib-hud-bottom {
        position: fixed;
        left: 12px;
        right: 12px;
        bottom: 12px;
        z-index: 2;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        pointer-events: none;
      }
      .nb-lib-help {
        background: #111111;
        color: #39ff14;
        border: 3px solid #111111;
        box-shadow: 5px 5px 0 #ff2a85;
        padding: 7px 12px;
        font-size: 12px;
        font-weight: 900;
        pointer-events: auto;
      }
      .nb-lib-return-btn {
        background: #00f0ff;
        color: #111111;
        border: 3px solid #111111;
        box-shadow: 5px 5px 0 #111111;
        padding: 8px 14px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 900;
        cursor: pointer;
        pointer-events: auto;
      }
      .nb-lib-return-btn:hover {
        background: #39ff14;
        transform: translate(-1px, -1px);
      }
      .nb-lib-monitor-callout {
        position: fixed;
        z-index: 3;
        transform: translate(-50%, -100%);
        background: #39ff14;
        color: #111111;
        border: 3px solid #111111;
        box-shadow: 4px 4px 0 #111111;
        padding: 4px 9px;
        font-size: 11px;
        font-weight: 900;
        white-space: nowrap;
        pointer-events: none;
        display: none;
      }
    `;
    parent.appendChild(style);
  }

  function createExitSignSvg() {
    return `
      <svg width="32" height="24" viewBox="0 0 32 24" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="0" y="0" width="32" height="24" fill="#111111"/>
        <rect x="2" y="2" width="28" height="20" fill="#00c853"/>
        <rect x="6" y="5" width="4" height="4" fill="#ffffff"/>
        <path fill="#ffffff" d="M5 10h6v6H9v5H7v-5H5v-6zm8 1h7v-2l5 3-5 3v-2h-7v-2z"/>
      </svg>
    `;
  }

  function ensureBottomRightExitIcon() {
    injectExitStyles();
    if (document.getElementById(EXIT_ICON_ID)) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = EXIT_ICON_ID;
    btn.title = 'EXIT — 도서관 관리자 시점으로 나가기';
    btn.setAttribute('aria-label', 'EXIT 비상구 프로그램 실행');
    btn.innerHTML = `${createExitSignSvg()}<span>EXIT</span>`;

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (typeof window.playRetroTone === 'function') {
        try { window.playRetroTone('open'); } catch {}
      }
      enterLibrarianWorld();
    });

    document.body.appendChild(btn);
  }

  function setExitIconVisibleInWorld(inWorld) {
    const icon = document.getElementById(EXIT_ICON_ID);
    if (!icon) return;
    icon.classList.toggle('is-hidden-in-world', Boolean(inWorld));
  }

  // 네오 브루탈리즘 스타일 텍스트 텍스처 생성기 (서가 라벨 / 모니터 화면 / 대출대 표지)
  function makeBrutalSignTexture(THREE, options = {}) {
    const {
      width = 512,
      height = 160,
      bg = '#ffe600',
      fg = '#111111',
      accent = '#ff2a85',
      title = 'KDC 000-999',
      subtitle = 'LIBRARIAN OVERSEER'
    } = options;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // 브루탈리즘 두꺼운 테두리 및 오프셋 블록
    ctx.fillStyle = accent;
    ctx.fillRect(14, 14, width - 28, 28);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, width - 10, height - 10);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px monospace';
    ctx.fillText(subtitle, 24, 34);

    ctx.fillStyle = fg;
    ctx.font = '900 48px monospace';
    ctx.fillText(title, 22, 106);

    ctx.font = '900 18px monospace';
    ctx.fillText('CLICK MONITOR TO RETURN TO OS 95', 24, 140);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function makeMonitorScreenTexture(THREE) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 384;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#008080';
    ctx.fillRect(0, 0, 512, 384);

    // 축소된 Win95 데스크톱 모티프
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(0, 344, 512, 40);
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 342, 512, 3);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 349, 76, 28);
    ctx.fillStyle = '#111111';
    ctx.font = '900 16px monospace';
    ctx.fillText('START', 18, 369);

    ctx.fillStyle = '#000080';
    ctx.fillRect(64, 56, 384, 220);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeRect(64, 56, 384, 220);

    ctx.fillStyle = '#39ff14';
    ctx.font = '900 28px monospace';
    ctx.fillText('MY-ARCHIVE 95 OS', 92, 114);

    ctx.fillStyle = '#ffe600';
    ctx.font = '900 22px monospace';
    ctx.fillText('[ CLICK MONITOR ]', 112, 168);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px monospace';
    ctx.fillText('RETURN TO DESKTOP VIEW', 104, 212);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function addBrutalMesh(THREE, parent, geo, mat, pos, rot, scale, outlineMat) {
    const mesh = new THREE.Mesh(geo, mat);
    if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
    if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);

    if (outlineMat) {
      const edges = new THREE.EdgesGeometry(geo, 22);
      const lines = new THREE.LineSegments(edges, outlineMat);
      mesh.add(lines);
    }
    parent.add(mesh);
    return mesh;
  }

  function buildNeoBrutalistLibrarianScene(THREE, scene) {
    scene.background = new THREE.Color(0xffdf00);
    scene.fog = new THREE.FogExp2(0xffdf00, 0.016);

    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffffff, 1.65);
    sun.position.set(14, 24, 16);
    scene.add(sun);

    const pinkFill = new THREE.DirectionalLight(0xff2a85, 0.8);
    pinkFill.position.set(-16, 10, -10);
    scene.add(pinkFill);

    const outlineMat = new THREE.LineBasicMaterial({ color: 0x111111 });

    // 과장된 체크무늬/격자 도서관 바닥
    const floorGeo = new THREE.BoxGeometry(120, 1, 120);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, flatShading: true });
    addBrutalMesh(THREE, scene, floorGeo, floorMat, [0, -0.5, 0], null, null, outlineMat);

    const gridHelper = new THREE.GridHelper(110, 22, 0x111111, 0x111111);
    gridHelper.position.y = 0.02;
    scene.add(gridHelper);

    // 도서관 관리자 책상 (전경 중앙 앞쪽)
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, roughness: 0.5, flatShading: true });
    const deskTopGeo = new THREE.BoxGeometry(11.5, 0.7, 5.2);
    addBrutalMesh(THREE, scene, deskTopGeo, deskMat, [0, 3.2, 2.2], null, null, outlineMat);

    const legGeo = new THREE.BoxGeometry(0.75, 3.2, 0.75);
    [
      [-5.1, 1.6, 0.1],
      [5.1, 1.6, 0.1],
      [-5.1, 1.6, 4.3],
      [5.1, 1.6, 4.3]
    ].forEach((p) => addBrutalMesh(THREE, scene, legGeo, deskMat, p, null, null, outlineMat));

    // 복귀용 3D CRT 모니터 그룹 (클릭 타겟)
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(0, 5.15, 1.8);
    monitorGroup.rotation.y = 0.08;
    scene.add(monitorGroup);

    const monitorBodyMat = new THREE.MeshStandardMaterial({ color: 0xf4f1e6, roughness: 0.55, flatShading: true });
    const monitorScreenMat = new THREE.MeshStandardMaterial({
      map: makeMonitorScreenTexture(THREE),
      emissive: 0x225555,
      emissiveIntensity: 0.45,
      roughness: 0.25
    });

    const standMesh = addBrutalMesh(
      THREE,
      monitorGroup,
      new THREE.BoxGeometry(1.5, 0.6, 1.4),
      monitorBodyMat,
      [0, -1.35, 0],
      null,
      null,
      outlineMat
    );
    const housingMesh = addBrutalMesh(
      THREE,
      monitorGroup,
      new THREE.BoxGeometry(3.4, 2.5, 2.4),
      monitorBodyMat,
      [0, 0.2, 0],
      null,
      null,
      outlineMat
    );
    const screenMesh = addBrutalMesh(
      THREE,
      monitorGroup,
      new THREE.PlaneGeometry(2.85, 2.05),
      monitorScreenMat,
      [0, 0.22, 1.22],
      null,
      null,
      null
    );

    const monitorHitMeshes = [standMesh, housingMesh, screenMesh];
    monitorHitMeshes.forEach((m) => {
      m.userData.isReturnMonitor = true;
    });

    // 책상 위 과장된 도서 더미 & 스탬프 블록
    const bookColors = [0xff2a85, 0x39ff14, 0x7b2cbf, 0xff6b00, 0x00f0ff];
    for (let i = 0; i < 7; i++) {
      const bMat = new THREE.MeshStandardMaterial({
        color: bookColors[i % bookColors.length],
        roughness: 0.5,
        flatShading: true
      });
      addBrutalMesh(
        THREE,
        scene,
        new THREE.BoxGeometry(1.9 - (i % 2) * 0.25, 0.42, 2.5),
        bMat,
        [-3.6, 3.76 + i * 0.43, 2.4 + ((i % 3) - 1) * 0.25],
        [0, (i - 3) * 0.14, 0],
        null,
        outlineMat
      );
    }

    // 거대한 네오 브루탈리즘 서가 & 과장된 KDC 라벨들
    const shelfSpecs = [
      { x: -15, z: -9, rotY: 0.45, title: 'KDC 020 문헌정보', accent: '#ff2a85', bg: '#ffffff' },
      { x: 0, z: -15, rotY: 0, title: 'KDC 370 교육·사서', accent: '#39ff14', bg: '#111111', fg: '#39ff14' },
      { x: 15, z: -9, rotY: -0.45, title: 'KDC 650 상업정보', accent: '#00f0ff', bg: '#ffffff' },
      { x: -18, z: 4, rotY: 1.15, title: '반납 지연 경고!', accent: '#ffe600', bg: '#ff2a85', fg: '#ffffff' },
      { x: 18, z: 4, rotY: -1.15, title: '열람실 통제 구역', accent: '#39ff14', bg: '#00f0ff', fg: '#111111' }
    ];

    shelfSpecs.forEach((spec, sIdx) => {
      const shelfGroup = new THREE.Group();
      shelfGroup.position.set(spec.x, 0, spec.z);
      shelfGroup.rotation.y = spec.rotY;
      scene.add(shelfGroup);

      const frameMat = new THREE.MeshStandardMaterial({
        color: sIdx % 2 === 0 ? 0xff2a85 : 0x7b2cbf,
        roughness: 0.55,
        flatShading: true
      });

      // 과장된 높이의 서가 기둥과 선반
      addBrutalMesh(THREE, shelfGroup, new THREE.BoxGeometry(0.6, 16, 2.8), frameMat, [-3.8, 8, 0], null, null, outlineMat);
      addBrutalMesh(THREE, shelfGroup, new THREE.BoxGeometry(0.6, 16, 2.8), frameMat, [3.8, 8, 0], null, null, outlineMat);

      for (let tier = 0; tier < 5; tier++) {
        const yPos = 2.2 + tier * 3.0;
        addBrutalMesh(THREE, shelfGroup, new THREE.BoxGeometry(7.2, 0.45, 2.7), frameMat, [0, yPos, 0], null, null, outlineMat);

        for (let b = 0; b < 8; b++) {
          const bkMat = new THREE.MeshStandardMaterial({
            color: bookColors[(tier + b + sIdx) % bookColors.length],
            roughness: 0.5,
            flatShading: true
          });
          const bh = 1.5 + ((b + tier) % 3) * 0.35;
          addBrutalMesh(
            THREE,
            shelfGroup,
            new THREE.BoxGeometry(0.68, bh, 1.85),
            bkMat,
            [-2.9 + b * 0.82, yPos + 0.22 + bh * 0.5, 0],
            [0, 0, ((b % 5) - 2) * 0.03],
            null,
            outlineMat
          );
        }
      }

      // 서가 상단 브루탈리즘 간판
      const signTex = makeBrutalSignTexture(THREE, {
        title: spec.title,
        subtitle: `OVERSEER RACK #0${sIdx + 1}`,
        bg: spec.bg,
        fg: spec.fg || '#111111',
        accent: spec.accent
      });
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      addBrutalMesh(THREE, shelfGroup, new THREE.BoxGeometry(7.8, 2.2, 0.4), signMat, [0, 17.2, 0.8], null, null, outlineMat);
    });

    // 공간에 떠다니는 과장된 브루탈리즘 장식 블록(대출증/태그/큐브)
    const floatingProps = [];
    for (let i = 0; i < 18; i++) {
      const isOcta = i % 3 === 0;
      const geo = isOcta ? new THREE.OctahedronGeometry(0.95, 0) : new THREE.BoxGeometry(1.3, 1.3, 1.3);
      const mat = new THREE.MeshStandardMaterial({
        color: bookColors[i % bookColors.length],
        roughness: 0.45,
        flatShading: true
      });
      const angle = (i / 18) * Math.PI * 2;
      const radius = 9.5 + (i % 4) * 3.8;
      const baseY = 5.5 + (i % 5) * 1.9;
      const mesh = addBrutalMesh(
        THREE,
        scene,
        geo,
        mat,
        [Math.cos(angle) * radius, baseY, Math.sin(angle) * radius - 3],
        [i * 0.3, i * 0.5, 0],
        null,
        outlineMat
      );
      floatingProps.push({ mesh, baseY, phase: i * 0.75, speed: 0.8 + (i % 4) * 0.25 });
    }

    return {
      monitorGroup,
      monitorHitMeshes,
      floatingProps
    };
  }

  function returnFromLibrarianWorld() {
    if (!__activeSession) return;
    const session = __activeSession;
    __activeSession = null;

    if (session.rafId) cancelAnimationFrame(session.rafId);
    window.removeEventListener('resize', session.onResize);
    window.removeEventListener('keydown', session.onKeyDown);

    try {
      session.renderer?.dispose();
    } catch {}

    session.stageEl?.remove();
    setExitIconVisibleInWorld(false);

    if (typeof window.playRetroTone === 'function') {
      try { window.playRetroTone('close'); } catch {}
    }

    const overlay = document.getElementById('os-boot-overlay');
    if (overlay && !window.__ARCHIVE_LOGGED_IN) {
      overlay.style.display = 'flex';
    }
  }

  async function enterLibrarianWorld() {
    if (__activeSession) return;
    injectExitStyles();
    setExitIconVisibleInWorld(true);

    document.getElementById(EXIT_STAGE_ID)?.remove();

    const stageEl = document.createElement('div');
    stageEl.id = EXIT_STAGE_ID;
    stageEl.innerHTML = `
      <div class="nb-lib-hud-top">
        <div class="nb-lib-badge">
          <div>[EXIT // LIBRARIAN OVERSEER WORLD]</div>
          <div style="font-size:11px; color:#333;">네오 브루탈리즘 도서관 관리자 시선 — 과장된 열람·서가 시점</div>
        </div>
        <div class="nb-lib-badge nb-lib-badge--hot" id="nb-lib-target-status">
          TARGET: 책상 위 CRT 모니터를 클릭해 OS로 복귀
        </div>
      </div>

      <div id="nb-lib-monitor-tag" class="nb-lib-monitor-callout">
        CLICK MONITOR -&gt; BACK TO MY-ARCHIVE 95
      </div>

      <div class="nb-lib-hud-bottom">
        <div class="nb-lib-help">
          시선 조작: 마우스 이동 / 클릭 드래그 · 복귀: 모니터 클릭 [ESC]
        </div>
        <button type="button" class="nb-lib-return-btn" id="nb-lib-quick-return">
          모니터 시점 복귀 (ESC)
        </button>
      </div>
    `;
    document.body.appendChild(stageEl);

    requestAnimationFrame(() => stageEl.classList.add('is-visible'));

    const THREE = await loadThree().catch(() => null);
    if (!THREE) {
      stageEl.remove();
      setExitIconVisibleInWorld(false);
      return;
    }

    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 720;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 220);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    stageEl.appendChild(renderer.domElement);

    const worldRefs = buildNeoBrutalistLibrarianScene(THREE, scene);

    // 도서관 관리자 시점(높은 책상 뒤 시선)
    const baseCamPos = new THREE.Vector3(0, 7.35, 7.6);
    camera.position.copy(baseCamPos);

    let yaw = 0;
    let pitch = -0.14;
    let hoverYawOffset = 0;
    let hoverPitchOffset = 0;
    let isDragging = false;
    let dragMoved = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let returningZoom = false;
    let zoomProgress = 0;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const monitorTagEl = document.getElementById('nb-lib-monitor-tag');
    const targetStatusEl = document.getElementById('nb-lib-target-status');

    const updateCameraLook = () => {
      const clampedPitch = Math.max(-0.85, Math.min(0.75, pitch + hoverPitchOffset));
      const totalYaw = yaw + hoverYawOffset;
      const euler = new THREE.Euler(clampedPitch, totalYaw, 0, 'YXZ');
      const forward = new THREE.Vector3(0, 0, -1).applyEuler(euler);
      camera.lookAt(camera.position.clone().add(forward));
    };

    const hitTestMonitor = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(worldRefs.monitorHitMeshes, false);
      return hits.length > 0;
    };

    const updateMonitorCallout = (clientX, clientY, isOverMonitor) => {
      stageEl.classList.toggle('is-hovering-monitor', isOverMonitor);
      if (targetStatusEl) {
        targetStatusEl.textContent = isOverMonitor
          ? 'MONITOR LOCKED — 클릭하면 OS로 돌아갑니다!'
          : 'TARGET: 책상 위 CRT 모니터를 클릭해 OS로 복귀';
      }
      if (!monitorTagEl) return;

      const worldCenter = new THREE.Vector3();
      worldRefs.monitorGroup.getWorldPosition(worldCenter);
      worldCenter.y += 1.75;
      const projected = worldCenter.clone().project(camera);

      if (projected.z < 1) {
        const sx = (projected.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-projected.y * 0.5 + 0.5) * window.innerHeight;
        monitorTagEl.style.display = 'block';
        monitorTagEl.style.left = `${Math.max(90, Math.min(window.innerWidth - 90, sx))}px`;
        monitorTagEl.style.top = `${Math.max(48, Math.min(window.innerHeight - 54, sy))}px`;
        monitorTagEl.style.background = isOverMonitor ? '#ff2a85' : '#39ff14';
        monitorTagEl.style.color = isOverMonitor ? '#ffffff' : '#111111';
      } else {
        monitorTagEl.style.display = 'none';
      }

      if (typeof clientX === 'number' && typeof clientY === 'number' && isOverMonitor && monitorTagEl.style.display === 'block') {
        monitorTagEl.style.left = `${Math.max(90, Math.min(window.innerWidth - 90, clientX))}px`;
        monitorTagEl.style.top = `${Math.max(48, Math.min(window.innerHeight - 54, clientY - 18))}px`;
      }
    };

    const triggerMonitorReturn = () => {
      if (returningZoom) return;
      returningZoom = true;
      zoomProgress = 0;
      if (typeof window.playRetroTone === 'function') {
        try { window.playRetroTone('click'); } catch {}
      }
    };

    renderer.domElement.addEventListener('pointerdown', (e) => {
      if (returningZoom) return;
      isDragging = true;
      dragMoved = false;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      stageEl.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (returningZoom) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;

      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;

        yaw -= dx * 0.0055;
        pitch -= dy * 0.0045;
        pitch = Math.max(-0.85, Math.min(0.75, pitch));
      } else {
        // 드래그하지 않을 때도 마우스 이동에 따른 부드러운 시선 패럴랙스
        hoverYawOffset = -nx * 0.28;
        hoverPitchOffset = -ny * 0.16;
      }

      const overMon = hitTestMonitor(e.clientX, e.clientY);
      updateMonitorCallout(e.clientX, e.clientY, overMon);
    });

    window.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      const wasClick = !dragMoved;
      isDragging = false;
      stageEl.classList.remove('is-dragging');

      if (wasClick && hitTestMonitor(e.clientX, e.clientY)) {
        triggerMonitorReturn();
      }
    });

    document.getElementById('nb-lib-quick-return')?.addEventListener('click', triggerMonitorReturn);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerMonitorReturn();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const onResize = () => {
      if (!__activeSession) return;
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const startTime = performance.now();
    const animate = (now) => {
      if (!__activeSession) return;
      const elapsed = (now - startTime) * 0.001;

      worldRefs.floatingProps.forEach((p) => {
        p.mesh.position.y = p.baseY + Math.sin(elapsed * p.speed + p.phase) * 0.65;
        p.mesh.rotation.y += 0.012 * p.speed;
        p.mesh.rotation.x += 0.007 * p.speed;
      });

      if (returningZoom) {
        zoomProgress = Math.min(1, zoomProgress + 0.055);
        const eased = 1 - Math.pow(1 - zoomProgress, 3);
        const monitorTarget = new THREE.Vector3(0, 5.35, 3.35);
        camera.position.lerpVectors(baseCamPos, monitorTarget, eased);
        camera.lookAt(0, 5.35, 1.8);
        stageEl.style.opacity = String(Math.max(0, 1 - zoomProgress * 0.85));

        if (zoomProgress >= 1) {
          returnFromLibrarianWorld();
          return;
        }
      } else {
        updateCameraLook();
        updateMonitorCallout(undefined, undefined, false);
      }

      renderer.render(scene, camera);
      __activeSession.rafId = requestAnimationFrame(animate);
    };

    __activeSession = {
      stageEl,
      renderer,
      rafId: 0,
      onResize,
      onKeyDown
    };
    __activeSession.rafId = requestAnimationFrame(animate);
  }

  function bindExistingExitTriggers() {
    document.querySelectorAll('#icon-exit, #btn-exit-world, [data-app="exit"], [data-exit-world]').forEach((el) => {
      if (el && !el.__exitWorldBound) {
        el.__exitWorldBound = true;
        el.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          enterLibrarianWorld();
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    ensureBottomRightExitIcon();
    bindExistingExitTriggers();
  });

  window.addEventListener('load', () => {
    ensureBottomRightExitIcon();
    bindExistingExitTriggers();
  }, { once: true });

  window.enterLibrarianWorld = enterLibrarianWorld;
  window.returnFromLibrarianWorld = returnFromLibrarianWorld;
})();
