// ============================================================
// MY-ARCHIVE 95 OS — EXIT 비상구: 네오 브루탈리즘 도서관 관리자 시선 월드
// File: EXIT.js
// Flow: Bottom-Right EXIT Icon -> Neo-Brutalist Librarian 3D World
//       (Mouse Move + Drag Look + Indistinct Crowd/Noise/Clatter Audio)
//       -> Click CRT Monitor -> Return to OS
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.exitLibrarianWorld = 'v2026.11.30-neobrutalist-librarian-cam-ambient';

  const EXIT_ICON_ID = 'myarchive95-exit-emergency-icon';
  const EXIT_STAGE_ID = 'myarchive95-exit-librarian-stage';
  const EXIT_STYLE_ID = 'myarchive95-exit-librarian-style';

  let __threePromise = null;
  let __activeSession = null;

  function isWorldSoundEnabled() {
    if (typeof window.__WIN95_SOUND_ENABLED === 'boolean') return window.__WIN95_SOUND_ENABLED;
    try {
      const raw = localStorage.getItem('myarchive95_setup_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.sound === 'boolean') return parsed.sound;
      }
    } catch {}
    return true;
  }

  // 현실 세계 환경음: 노이즈 + 알아들을 수 없는 말소리(웅얼거림) + 물건 부딪히는 백색소음
  function createLibrarianAmbientAudio() {
    let ctx = null;
    let masterGain = null;
    let clatterTimer = null;
    let murmurTimer = null;
    let mutedByUser = false;
    let stopped = false;

    const ensureContext = () => {
      if (stopped) return null;
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        masterGain.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    };

    const createNoiseBuffer = (audioCtx, seconds = 2.0, type = 'white') => {
      const len = Math.max(1, Math.floor(audioCtx.sampleRate * seconds));
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;

      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'brown') {
          lastOut = (lastOut + 0.03 * white) / 1.03;
          data[i] = lastOut * 3.2;
        } else if (type === 'pink') {
          lastOut = lastOut * 0.92 + white * 0.18;
          data[i] = lastOut;
        } else {
          data[i] = white;
        }
      }
      return buf;
    };

    // 1) 백색/브라운 룸 노이즈 바닥 깔기
    const setupRoomNoise = (audioCtx) => {
      const roomBuf = createNoiseBuffer(audioCtx, 3.0, 'brown');
      const src = audioCtx.createBufferSource();
      src.buffer = roomBuf;
      src.loop = true;

      const lowpass = audioCtx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(520, audioCtx.currentTime);

      const roomGain = audioCtx.createGain();
      roomGain.gain.setValueAtTime(0.22, audioCtx.currentTime);

      src.connect(lowpass);
      lowpass.connect(roomGain);
      roomGain.connect(masterGain);
      src.start();
    };

    // 2) 알아들을 수 없는 사람들 말소리(포먼트 변조된 웅얼거림)
    const triggerIndistinctMurmur = () => {
      if (stopped || mutedByUser || !isWorldSoundEnabled()) return;
      const audioCtx = ensureContext();
      if (!audioCtx || !masterGain) return;

      const now = audioCtx.currentTime;
      const dur = 0.55 + Math.random() * 1.15;
      const murmurBuf = createNoiseBuffer(audioCtx, dur + 0.2, 'pink');

      const src = audioCtx.createBufferSource();
      src.buffer = murmurBuf;

      // 말소리 대역(320Hz~1400Hz)을 천천히 흔들어 자음/모음 형태만 흐릿하게 생성
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      const baseFreq = 360 + Math.random() * 520;
      bp.frequency.setValueAtTime(baseFreq, now);
      bp.frequency.linearRampToValueAtTime(baseFreq + (Math.random() * 260 - 130), now + dur * 0.5);
      bp.frequency.linearRampToValueAtTime(340 + Math.random() * 420, now + dur);
      bp.Q.setValueAtTime(2.6 + Math.random() * 2.2, now);

      const env = audioCtx.createGain();
      const peak = 0.065 + Math.random() * 0.075;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + Math.min(0.18, dur * 0.3));
      env.gain.setValueAtTime(peak * 0.85, now + dur * 0.65);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(bp);
      bp.connect(env);
      env.connect(masterGain);
      src.start(now);
      src.stop(now + dur + 0.05);
    };

    // 3) 물건 부딪히는 백색소음 느낌의 타격/마찰 노이즈
    const triggerObjectClatter = () => {
      if (stopped || mutedByUser || !isWorldSoundEnabled()) return;
      const audioCtx = ensureContext();
      if (!audioCtx || !masterGain) return;

      const now = audioCtx.currentTime;
      const hits = Math.random() < 0.35 ? 2 : 1; // 겹쳐서 부딪히는 느낌

      for (let h = 0; h < hits; h++) {
        const offset = h * (0.045 + Math.random() * 0.065);
        const burstDur = 0.035 + Math.random() * 0.075;
        const burstBuf = createNoiseBuffer(audioCtx, burstDur + 0.03, 'white');

        const src = audioCtx.createBufferSource();
        src.buffer = burstBuf;

        // 백색소음 기반 필터링으로 책·카트·블록 부딪힘 질감 연출
        const filter = audioCtx.createBiquadFilter();
        filter.type = Math.random() < 0.5 ? 'bandpass' : 'highpass';
        filter.frequency.setValueAtTime(750 + Math.random() * 1900, now + offset);
        filter.Q.setValueAtTime(1.1 + Math.random() * 2.4, now + offset);

        const gain = audioCtx.createGain();
        const vol = 0.14 + Math.random() * 0.18;
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.linearRampToValueAtTime(vol, now + offset + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + burstDur);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        src.start(now + offset);
        src.stop(now + offset + burstDur + 0.02);
      }
    };

    const scheduleLoops = () => {
      const scheduleNextMurmur = () => {
        if (stopped) return;
        const delayMs = 320 + Math.random() * 680;
        murmurTimer = setTimeout(() => {
          triggerIndistinctMurmur();
          scheduleNextMurmur();
        }, delayMs);
      };

      const scheduleNextClatter = () => {
        if (stopped) return;
        const delayMs = 450 + Math.random() * 1350;
        clatterTimer = setTimeout(() => {
          triggerObjectClatter();
          scheduleNextClatter();
        }, delayMs);
      };

      scheduleNextMurmur();
      scheduleNextClatter();
    };

    const applyGainState = () => {
      if (!ctx || !masterGain || stopped) return;
      const active = !mutedByUser && isWorldSoundEnabled();
      const target = active ? 0.85 : 0.0001;
      try {
        masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
      } catch {}
    };

    const start = () => {
      if (stopped) return;
      if (!isWorldSoundEnabled()) return;
      const audioCtx = ensureContext();
      if (!audioCtx || !masterGain) return;
      setupRoomNoise(audioCtx);
      applyGainState();
      triggerIndistinctMurmur();
      triggerObjectClatter();
      scheduleLoops();
    };

    const setMuted = (mute) => {
      mutedByUser = Boolean(mute);
      if (!mutedByUser && isWorldSoundEnabled()) {
        const audioCtx = ensureContext();
        if (audioCtx && masterGain && masterGain.numberOfInputs === 0) {
          setupRoomNoise(audioCtx);
          scheduleLoops();
        }
      }
      applyGainState();
      return !mutedByUser;
    };

    const stop = () => {
      stopped = true;
      if (murmurTimer) {
        clearTimeout(murmurTimer);
        murmurTimer = null;
      }
      if (clatterTimer) {
        clearTimeout(clatterTimer);
        clatterTimer = null;
      }
      if (ctx) {
        try {
          masterGain?.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
        } catch {}
        setTimeout(() => {
          try { ctx.close(); } catch {}
          ctx = null;
          masterGain = null;
        }, 90);
      }
    };

    return {
      start,
      stop,
      setMuted,
      isMuted: () => mutedByUser
    };
  }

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
      .nb-lib-top-right {
        display: flex;
        gap: 8px;
        align-items: center;
        flex-wrap: wrap;
        pointer-events: auto;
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
      .nb-lib-audio-btn {
        background: #39ff14;
        color: #111111;
        border: 3px solid #111111;
        box-shadow: 5px 5px 0 #111111;
        padding: 7px 11px;
        font-family: inherit;
        font-size: 12px;
        font-weight: 900;
        cursor: pointer;
      }
      .nb-lib-audio-btn.is-muted {
        background: #d0d0d0;
        color: #333333;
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

    const floorGeo = new THREE.BoxGeometry(120, 1, 120);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, flatShading: true });
    addBrutalMesh(THREE, scene, floorGeo, floorMat, [0, -0.5, 0], null, null, outlineMat);

    const gridHelper = new THREE.GridHelper(110, 22, 0x111111, 0x111111);
    gridHelper.position.y = 0.02;
    scene.add(gridHelper);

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
      session.ambientAudio?.stop();
    } catch {}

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

    const ambientAudio = createLibrarianAmbientAudio();
    ambientAudio.start();

    const stageEl = document.createElement('div');
    stageEl.id = EXIT_STAGE_ID;
    stageEl.innerHTML = `
      <div class="nb-lib-hud-top">
        <div class="nb-lib-badge">
          <div>[EXIT // LIBRARIAN OVERSEER WORLD]</div>
          <div style="font-size:11px; color:#333;">네오 브루탈리즘 도서관 관리자 시선 — 노이즈·웅얼거림·물건 부딪힘 음향</div>
        </div>
        <div class="nb-lib-top-right">
          <button type="button" class="nb-lib-audio-btn" id="nb-lib-audio-toggle">
            NOISE / MURMUR: ON
          </button>
          <div class="nb-lib-badge nb-lib-badge--hot" id="nb-lib-target-status">
            TARGET: 책상 위 CRT 모니터를 클릭해 OS로 복귀
          </div>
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

    const audioToggleBtn = document.getElementById('nb-lib-audio-toggle');
    if (audioToggleBtn) {
      if (!isWorldSoundEnabled()) {
        audioToggleBtn.textContent = 'NOISE / MURMUR: MUTED';
        audioToggleBtn.classList.add('is-muted');
      }
      audioToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextUnmuted = !ambientAudio.isMuted();
        ambientAudio.setMuted(!nextUnmuted);
        audioToggleBtn.textContent = nextUnmuted ? 'NOISE / MURMUR: ON' : 'NOISE / MURMUR: OFF';
        audioToggleBtn.classList.toggle('is-muted', !nextUnmuted);
      });
    }

    requestAnimationFrame(() => stageEl.classList.add('is-visible'));

    const THREE = await loadThree().catch(() => null);
    if (!THREE) {
      ambientAudio.stop();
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
      ambientAudio,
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
