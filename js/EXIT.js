// ============================================================
// MY-ARCHIVE 95 OS — EXIT 비상구: 네오 브루탈리즘 도서관 관리자 시선 월드
// File: EXIT.js
// ============================================================

(function () {
  window.__MOD_VERSIONS = window.__MOD_VERSIONS || {};
  window.__MOD_VERSIONS.exitLibrarianWorld = 'v2026.12.08-desktop-corner-icon';

  const EXIT_ICON_ID = 'icon-exit';
  const LEGACY_EXIT_ICON_ID = 'myarchive95-exit-emergency-icon';
  const EXIT_STAGE_ID = 'myarchive95-exit-librarian-stage';
  const EXIT_STYLE_ID = 'myarchive95-exit-librarian-style';

  let __threePromise = null;
  let __activeSession = null;
  let __desktopObserver = null;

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

  function createLibrarianAmbientAudio() {
    let ctx = null;
    let masterGain = null;
    let clatterTimer = null;
    let murmurTimer = null;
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

    const triggerIndistinctMurmur = () => {
      if (stopped || !isWorldSoundEnabled()) return;
      const audioCtx = ensureContext();
      if (!audioCtx || !masterGain) return;

      const now = audioCtx.currentTime;
      const dur = 0.55 + Math.random() * 1.15;
      const murmurBuf = createNoiseBuffer(audioCtx, dur + 0.2, 'pink');

      const src = audioCtx.createBufferSource();
      src.buffer = murmurBuf;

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

    const triggerObjectClatter = () => {
      if (stopped || !isWorldSoundEnabled()) return;
      const audioCtx = ensureContext();
      if (!audioCtx || !masterGain) return;

      const now = audioCtx.currentTime;
      const hits = Math.random() < 0.35 ? 2 : 1;

      for (let h = 0; h < hits; h++) {
        const offset = h * (0.045 + Math.random() * 0.065);
        const burstDur = 0.035 + Math.random() * 0.075;
        const burstBuf = createNoiseBuffer(audioCtx, burstDur + 0.03, 'white');

        const src = audioCtx.createBufferSource();
        src.buffer = burstBuf;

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
        murmurTimer = setTimeout(() => {
          triggerIndistinctMurmur();
          scheduleNextMurmur();
        }, 320 + Math.random() * 680);
      };

      const scheduleNextClatter = () => {
        if (stopped) return;
        clatterTimer = setTimeout(() => {
          triggerObjectClatter();
          scheduleNextClatter();
        }, 450 + Math.random() * 1350);
      };

      scheduleNextMurmur();
      scheduleNextClatter();
    };

    const start = () => {
      if (stopped || !isWorldSoundEnabled()) return;
      const audioCtx = ensureContext();
      if (!audioCtx || !masterGain) return;
      setupRoomNoise(audioCtx);
      masterGain.gain.setTargetAtTime(0.85, audioCtx.currentTime, 0.08);
      triggerIndistinctMurmur();
      triggerObjectClatter();
      scheduleLoops();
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

    return { start, stop };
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
      #desktop-area #${EXIT_ICON_ID}.exit-desktop-icon {
        position: absolute;
        right: 14px;
        bottom: 14px;
        left: auto;
        top: auto;
        z-index: 1;
        width: 72px;
        padding: 4px 2px;
        margin: 0;
        background: transparent;
        border: 1px solid transparent;
        box-shadow: none;
        border-radius: 0;
        color: #ffffff;
        font-family: "DungGeunMo", "Galmuri11", "Fixedsys", monospace;
        font-size: 12px;
        font-weight: 400;
        line-height: 1.25;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        cursor: pointer;
        user-select: none;
        text-align: center;
        -webkit-tap-highlight-color: transparent;
      }
      #desktop-area #${EXIT_ICON_ID}.exit-desktop-icon .exit-icon-graphic {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        filter: drop-shadow(1px 1px 0 #000000);
        pointer-events: none;
      }
      #desktop-area #${EXIT_ICON_ID}.exit-desktop-icon .exit-icon-label {
        display: inline-block;
        padding: 1px 4px;
        color: #ffffff;
        background: transparent;
        border: 1px solid transparent;
        text-shadow: 1px 1px 0 #000000, -1px -1px 0 rgba(0, 0, 0, 0.45);
        letter-spacing: 0.03em;
        word-break: keep-all;
        pointer-events: none;
      }
      #desktop-area #${EXIT_ICON_ID}.exit-desktop-icon:hover .exit-icon-label {
        background: rgba(0, 0, 128, 0.55);
      }
      #desktop-area #${EXIT_ICON_ID}.exit-desktop-icon:focus-visible,
      #desktop-area #${EXIT_ICON_ID}.exit-desktop-icon:active {
        outline: none;
      }
      #desktop-area #${EXIT_ICON_ID}.exit-desktop-icon:focus-visible .exit-icon-label,
      #desktop-area #${EXIT_ICON_ID}.exit-desktop-icon:active .exit-icon-label {
        background: #000080;
        color: #ffffff;
        border: 1px dotted #ffff00;
        text-shadow: none;
      }
      #desktop-area #${EXIT_ICON_ID}.exit-desktop-icon:active .exit-icon-graphic {
        transform: translate(1px, 1px);
      }
      #desktop-area #${EXIT_ICON_ID}.exit-desktop-icon.is-hidden-in-world {
        display: none !important;
      }
      @media (max-width: 768px) {
        #desktop-area #${EXIT_ICON_ID}.exit-desktop-icon {
          right: 10px;
          width: 64px;
          font-size: 11px;
        }
      }

      #${EXIT_STAGE_ID} {
        position: fixed;
        inset: 0;
        z-index: 1000050;
        background: #ffdf00;
        overflow: hidden;
        user-select: none;
        opacity: 0;
        transition: opacity 0.2s ease;
      }
      #${EXIT_STAGE_ID}.is-visible {
        opacity: 1;
      }
      #${EXIT_STAGE_ID} canvas {
        position: relative;
        z-index: 1;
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

      .nb-2d-layer {
        position: fixed;
        inset: 0;
        z-index: 2;
        pointer-events: none;
        overflow: hidden;
      }
      .nb-2d-stamp {
        position: absolute;
        background: #ffffff;
        color: #111111;
        border: 4px solid #111111;
        box-shadow: 7px 7px 0 #111111;
        padding: 8px 14px;
        font-family: "Impact", "Arial Black", "DungGeunMo", sans-serif;
        font-weight: 900;
        letter-spacing: 0.05em;
        line-height: 1;
        text-transform: uppercase;
      }
      .nb-2d-stamp--pink {
        background: #ff2a85;
        color: #ffffff;
        box-shadow: 7px 7px 0 #111111;
      }
      .nb-2d-stamp--lime {
        background: #39ff14;
        color: #111111;
        box-shadow: 7px 7px 0 #111111;
      }
      .nb-2d-stamp--cyan {
        background: #00f0ff;
        color: #111111;
        box-shadow: 7px 7px 0 #111111;
      }
      .nb-2d-stamp--dark {
        background: #111111;
        color: #ffe600;
        box-shadow: 7px 7px 0 #ff2a85;
      }
      .nb-2d-barcode {
        position: absolute;
        width: 150px;
        height: 34px;
        background: repeating-linear-gradient(
          90deg,
          #111111 0px,
          #111111 4px,
          #ffffff 4px,
          #ffffff 7px,
          #111111 7px,
          #111111 9px,
          #ffffff 9px,
          #ffffff 14px
        );
        border: 4px solid #111111;
        box-shadow: 6px 6px 0 #111111;
      }
      .nb-2d-crosshair {
        position: absolute;
        width: 44px;
        height: 44px;
        border: 4px solid #111111;
        background: #ffe600;
        box-shadow: 5px 5px 0 #111111;
      }
      .nb-2d-crosshair::before,
      .nb-2d-crosshair::after {
        content: "";
        position: absolute;
        background: #111111;
      }
      .nb-2d-crosshair::before {
        left: 50%;
        top: 5px;
        bottom: 5px;
        width: 4px;
        transform: translateX(-50%);
      }
      .nb-2d-crosshair::after {
        top: 50%;
        left: 5px;
        right: 5px;
        height: 4px;
        transform: translateY(-50%);
      }
      .nb-2d-stripe-bar {
        position: absolute;
        height: 22px;
        border: 4px solid #111111;
        box-shadow: 6px 6px 0 #111111;
        background: repeating-linear-gradient(
          -45deg,
          #111111 0px,
          #111111 10px,
          #ffe600 10px,
          #ffe600 20px
        );
      }
    `;
    parent.appendChild(style);
  }

  function createExitSignSvg() {
    return `
      <svg width="32" height="26" viewBox="0 0 32 26" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="0" y="0" width="32" height="26" fill="#111111"/>
        <rect x="1" y="1" width="30" height="1" fill="#ffffff"/>
        <rect x="1" y="1" width="1" height="24" fill="#ffffff"/>
        <rect x="2" y="2" width="28" height="22" fill="#00a844"/>
        <rect x="6" y="5" width="4" height="4" fill="#ffffff"/>
        <path fill="#ffffff" d="M5 10h6v6H9v6H7v-6H5v-6zm8 2h7v-2l6 3.5-6 3.5v-2h-7v-3z"/>
      </svg>
    `;
  }

  function updateExitDesktopIconOffset() {
    const icon = document.getElementById(EXIT_ICON_ID);
    const desktopArea = document.getElementById('desktop-area');
    if (!icon || !desktopArea) return;

    const desktopRect = desktopArea.getBoundingClientRect();
    const taskbar = document.querySelector('.os-taskbar');
    let bottomOffset = 14;

    if (taskbar && desktopRect.height > 0) {
      const taskbarRect = taskbar.getBoundingClientRect();
      if (taskbarRect.height > 0 && desktopRect.bottom > taskbarRect.top) {
        bottomOffset = Math.max(14, Math.round(desktopRect.bottom - taskbarRect.top) + 12);
      }
    }

    icon.style.bottom = `${bottomOffset}px`;
  }

  function mountDesktopCornerExitIcon() {
    injectExitStyles();
    document.getElementById(LEGACY_EXIT_ICON_ID)?.remove();

    const desktopArea = document.getElementById('desktop-area');
    if (!desktopArea) return false;

    if (window.getComputedStyle(desktopArea).position === 'static') {
      desktopArea.style.position = 'relative';
    }

    let icon = document.getElementById(EXIT_ICON_ID);
    if (!icon) {
      icon = document.createElement('button');
      icon.type = 'button';
      icon.id = EXIT_ICON_ID;
      icon.className = 'desktop-icon exit-desktop-icon';
      icon.title = 'EXIT';
      icon.setAttribute('aria-label', 'EXIT');
      icon.innerHTML = `<span class="exit-icon-graphic">${createExitSignSvg()}</span><span class="exit-icon-label">EXIT</span>`;
    } else {
      icon.classList.add('desktop-icon', 'exit-desktop-icon');
    }

    if (!icon.__exitWorldBound) {
      icon.__exitWorldBound = true;
      icon.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (typeof window.playRetroTone === 'function') {
          try { window.playRetroTone('open'); } catch {}
        }
        enterLibrarianWorld();
      });
    }

    if (icon.parentElement !== desktopArea) {
      desktopArea.appendChild(icon);
    }

    updateExitDesktopIconOffset();
    return true;
  }

  function ensureDesktopExitIconMounted() {
    if (mountDesktopCornerExitIcon()) return;
    if (__desktopObserver || typeof MutationObserver !== 'function') return;

    const root = document.body || document.documentElement;
    if (!root) return;

    __desktopObserver = new MutationObserver(() => {
      if (mountDesktopCornerExitIcon() && __desktopObserver) {
        __desktopObserver.disconnect();
        __desktopObserver = null;
      }
    });

    __desktopObserver.observe(root, { childList: true, subtree: true });
  }

  function setExitIconVisibleInWorld(inWorld) {
    const icon = document.getElementById(EXIT_ICON_ID);
    if (!icon) return;
    icon.classList.toggle('is-hidden-in-world', Boolean(inWorld));
  }

  function makeBrutalSignTexture(THREE, options = {}) {
    const {
      width = 512,
      height = 160,
      bg = '#ffe600',
      fg = '#111111',
      accent = '#ff2a85',
      title = 'KDC 000-999'
    } = options;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = accent;
    ctx.fillRect(12, 12, width - 24, 26);

    ctx.strokeStyle = fg;
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, width - 12, height - 12);

    ctx.fillStyle = fg;
    ctx.font = '900 54px sans-serif';
    ctx.fillText(title, 24, 114);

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
    ctx.fillRect(0, 342, 512, 4);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8, 349, 78, 28);
    ctx.fillStyle = '#111111';
    ctx.font = '900 18px monospace';
    ctx.fillText('START', 18, 369);

    ctx.fillStyle = '#000080';
    ctx.fillRect(58, 52, 396, 228);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(58, 52, 396, 228);

    ctx.fillStyle = '#39ff14';
    ctx.font = '900 32px monospace';
    ctx.fillText('MY-ARCHIVE 95', 96, 126);

    ctx.fillStyle = '#ffe600';
    ctx.font = '900 28px monospace';
    ctx.fillText('OS 95 DESKTOP', 112, 184);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px monospace';
    ctx.fillText('>> MONITOR <<', 142, 236);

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
    scene.fog = new THREE.FogExp2(0xffdf00, 0.015);

    scene.add(new THREE.AmbientLight(0xffffff, 1.4));

    const sun = new THREE.DirectionalLight(0xffffff, 1.7);
    sun.position.set(14, 24, 16);
    scene.add(sun);

    const pinkFill = new THREE.DirectionalLight(0xff2a85, 0.85);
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
    addBrutalMesh(THREE, scene, new THREE.BoxGeometry(11.5, 0.7, 5.2), deskMat, [0, 3.2, 2.2], null, null, outlineMat);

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

    const highlightMat = new THREE.LineBasicMaterial({ color: 0xff2a85 });
    const highlightEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(3.62, 2.72, 2.62), 1);
    const monitorHighlightLines = new THREE.LineSegments(highlightEdges, highlightMat);
    monitorHighlightLines.position.set(0, 0.2, 0);
    monitorHighlightLines.scale.set(1.06, 1.06, 1.06);
    monitorHighlightLines.visible = false;
    monitorGroup.add(monitorHighlightLines);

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
      { x: -15, z: -9, rotY: 0.45, title: '020 LIB', accent: '#ff2a85', bg: '#ffffff' },
      { x: 0, z: -15, rotY: 0, title: '370 EDU', accent: '#39ff14', bg: '#111111', fg: '#39ff14' },
      { x: 15, z: -9, rotY: -0.45, title: '650 BIZ', accent: '#00f0ff', bg: '#ffffff' },
      { x: -18, z: 4, rotY: 1.15, title: 'OVERDUE', accent: '#ffe600', bg: '#ff2a85', fg: '#ffffff' },
      { x: 18, z: 4, rotY: -1.15, title: 'STACKS', accent: '#39ff14', bg: '#00f0ff', fg: '#111111' }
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
      monitorHighlightLines,
      floatingProps
    };
  }

  function returnFromLibrarianWorld() {
    if (!__activeSession) return;
    const session = __activeSession;
    __activeSession = null;

    if (session.rafId) cancelAnimationFrame(session.rafId);
    window.removeEventListener('resize', session.onResize);
    window.removeEventListener('pointermove', session.onPointerMove);
    window.removeEventListener('pointerup', session.onPointerUp);

    try {
      session.ambientAudio?.stop();
    } catch {}

    try {
      session.renderer?.dispose();
    } catch {}

    session.stageEl?.remove();
    setExitIconVisibleInWorld(false);
    updateExitDesktopIconOffset();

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
      <div class="nb-2d-layer" aria-hidden="true">
        <div class="nb-2d-stamp nb-2d-stamp--pink" style="left:22px; top:20px; font-size:28px; transform:rotate(-5deg);">EXIT // STACKS</div>
        <div class="nb-2d-stamp nb-2d-stamp--lime" style="right:26px; top:24px; font-size:22px; transform:rotate(4deg);">NO. 00-99</div>
        <div class="nb-2d-barcode" style="right:32px; top:84px; transform:rotate(-2deg);"></div>
        <div class="nb-2d-crosshair" style="left:36px; bottom:96px; transform:rotate(12deg);"></div>
        <div class="nb-2d-stripe-bar" style="left:98px; bottom:24px; width:240px; transform:rotate(-2deg);"></div>
        <div class="nb-2d-stamp nb-2d-stamp--cyan" style="right:28px; bottom:24px; font-size:20px; transform:rotate(3deg);">CRT 95</div>
        <div class="nb-2d-stamp nb-2d-stamp--dark" style="left:50%; top:18px; font-size:18px; transform:translateX(-50%) rotate(-1.5deg);">OVERSEER</div>
      </div>
    `;
    document.body.appendChild(stageEl);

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

    const setMonitorHighlighted = (active) => {
      stageEl.classList.toggle('is-hovering-monitor', Boolean(active));
      worldRefs.monitorHighlightLines.visible = Boolean(active);
    };

    const triggerMonitorReturn = () => {
      if (returningZoom) return;
      returningZoom = true;
      zoomProgress = 0;
      setMonitorHighlighted(false);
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

    const onPointerMove = (e) => {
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

      updateCameraLook();
      setMonitorHighlighted(hitTestMonitor(e.clientX, e.clientY));
    };

    const onPointerUp = (e) => {
      if (!isDragging) return;
      const wasClick = !dragMoved;
      isDragging = false;
      stageEl.classList.remove('is-dragging');

      if (wasClick && hitTestMonitor(e.clientX, e.clientY)) {
        triggerMonitorReturn();
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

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
      onPointerMove,
      onPointerUp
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

  window.addEventListener('resize', updateExitDesktopIconOffset, { passive: true });
  window.addEventListener('orientationchange', updateExitDesktopIconOffset, { passive: true });

  document.addEventListener('DOMContentLoaded', () => {
    ensureDesktopExitIconMounted();
    bindExistingExitTriggers();
  });

  window.addEventListener('load', () => {
    ensureDesktopExitIconMounted();
    bindExistingExitTriggers();
  }, { once: true });

  window.enterLibrarianWorld = enterLibrarianWorld;
  window.returnFromLibrarianWorld = returnFromLibrarianWorld;
})();
