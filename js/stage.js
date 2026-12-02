// Escenario Interactivo Fullscreen (100vw x 100vh) - Hotel 67: Caos y Corazon (v2)
// Ciclo Dia/Noche/Hora 67, Evolucion Visual, Check-in Activo, 3 Crisis en Tiempo Real,
// Juice (Hit-Stop, Particulas por Recurso, Texto Flotante) y Cinematica Hiperespacio PS1
window.HotelStage = (function () {
    let canvas = null;
    let ctx = null;
    let bgImg = new Image();
    let bgLoaded = false;
    let initialized = false;

    // Callbacks normalizados segun contrato B.5
    let cb = {
        onBellClick: null,
        onBonusClick: null,
        onHotspotClick: null,
        onCheckinServed: null,
        onCheckinMissed: null,
        onCrisisStart: null,
        onCrisisProgress: null,
        onCrisisEnd: null
    };

    // Rectangulo 'cover' de lobby_bg.jpg en coordenadas del canvas
    let imgRect = { x: 0, y: 0, w: 1280, h: 720 };

    // Estado de animacion, hit-stop y efectos
    let sceneTime = 0;
    let elapsedActiveTime = 0;
    let hitStopTimer = 0;
    let hitStopFlash = 0;
    let shakeTime = 0;
    let shakeIntensity = 0;
    let bellSquash = 0;
    let bellSquashVel = 0;
    let bellFlash = 0;
    let discoDrop = 0;

    // Colecciones de VFX
    let particles = [];
    let rings = [];
    let flyingCoins = [];
    let floatTexts = [];
    let dustMotes = [];
    let nightGhosts = [];
    let autoBeams = [];

    // Hover y puntero
    let mouseCanvas = { x: -9999, y: -9999, inside: false };
    let hoveredHotspot = null;
    let hoveredRectIndex = 0;
    let hoveredBonus = false;
    let hoveredCheckinUid = null;
    let hoveredCrisisTargetIdx = -1;
    let hoverAnim = 0;

    // Coordenadas normalizadas clave del fondo lobby_bg.jpg
    const BELL_NORM = { nx: 0.56, ny: 0.51 };
    const BELL_CLICK_BOX = { x1: 0.36, y1: 0.45, x2: 0.64, y2: 0.66 };

    const RESOURCE_COLORS = {
        coins: { main: '#ffe600', glow: '#fff9c4', rim: '#b86b00', targetX: 115, targetY: 36 },
        reputation: { main: '#00f5ff', glow: '#d8ffff', rim: '#0077b6', targetX: 255, targetY: 36 },
        ectoplasm: { main: '#39ff14', glow: '#d9ffd0', rim: '#168000', targetX: 390, targetY: 36 },
        masterKeys: { main: '#ff006e', glow: '#ffc4e1', rim: '#990042', targetX: 520, targetY: 36 },
        masterkeys: { main: '#ff006e', glow: '#ffc4e1', rim: '#990042', targetX: 520, targetY: 36 },
        tokens: { main: '#c77dff', glow: '#f3d9ff', rim: '#5a189a', targetX: 640, targetY: 36 },
        shards67: { main: '#ff9e00', glow: '#fff1cc', rim: '#9e5300', targetX: 640, targetY: 36 }
    };

    const CHANDELIERS = [
        { nx: 0.24, ny: 0.15, phase: 0.0 },
        { nx: 0.50, ny: 0.15, phase: 2.1 },
        { nx: 0.76, ny: 0.15, phase: 4.2 }
    ];

    const ARCADE_SCREENS = [
        { nx: 0.875, ny: 0.50, nw: 0.036, nh: 0.045, color: '#00f5ff', phase: 0.4 },
        { nx: 0.925, ny: 0.52, nw: 0.038, nh: 0.048, color: '#ff006e', phase: 1.9 },
        { nx: 0.962, ny: 0.56, nw: 0.028, nh: 0.045, color: '#39ff14', phase: 3.5 }
    ];

    const DOORS_NORM = [
        { nx: 0.22, ny: 0.51 },
        { nx: 0.33, ny: 0.51 },
        { nx: 0.67, ny: 0.51 },
        { nx: 0.78, ny: 0.51 }
    ];

    // Hotspots interactivos del mundo v2 (sin emojis)
    const HOTSPOTS = [
        {
            id: 'bell',
            action: 'bell',
            tag: 'CAMPANA',
            label: 'Tocar Campana [ESPACIO]',
            color: '#ffe600',
            rects: [{ x1: 0.37, y1: 0.46, x2: 0.63, y2: 0.65 }]
        },
        {
            id: 'minigames',
            action: 'minigames',
            tag: 'CASINO',
            label: 'Casino y Minijuegos',
            color: '#ff006e',
            rects: [{ x1: 0.84, y1: 0.42, x2: 0.98, y2: 0.72 }]
        },
        {
            id: 'expeditions',
            action: 'expeditions',
            tag: 'ASCENSOR',
            label: 'Expediciones por Ascensor',
            color: '#39ff14',
            rects: [{ x1: 0.66, y1: 0.27, x2: 0.81, y2: 0.53 }]
        },
        {
            id: 'rooms',
            action: 'rooms',
            tag: 'SALAS',
            label: 'Habitaciones del Hotel',
            color: '#00f5ff',
            rects: [{ x1: 0.16, y1: 0.27, x2: 0.39, y2: 0.52 }]
        },
        {
            id: 'upgrades',
            action: 'upgrades',
            tag: 'MEJORAS',
            label: 'Habilidades y Sinergias',
            color: '#c77dff',
            rects: [{ x1: 0.45, y1: 0.25, x2: 0.55, y2: 0.44 }]
        },
        {
            id: 'pipes',
            action: 'pipes',
            tag: 'TUBERIAS',
            label: 'Calibrar Tuberias',
            color: '#ffd166',
            rects: [{ x1: 0.10, y1: 0.04, x2: 0.30, y2: 0.24 }]
        },
        {
            id: 'museum',
            action: 'museum',
            tag: 'MUSEO',
            label: 'Museo de Reliquias y VIPs',
            color: '#ff9e00',
            rects: [{ x1: 0.02, y1: 0.48, x2: 0.17, y2: 0.70 }]
        }
    ];

    const BUBBLES = ['67!', '+$', 'VIP', 'MAX', 'OK', 'TOP'];

    // Huespedes ambientales paseando por el vestibulo
    let guests = [
        createGuest('ghost', 0.24, 0.76, 0.055, 0.0, null, null),
        createGuest('raccoon', 0.72, 0.80, 0.062, 1.5, null, null),
        createGuest('alien', 0.42, 0.86, 0.048, 3.1, null, null),
        createGuest('grandpa', 0.30, 0.78, 0.042, 2.2, 1000000, 'grandpa_lab'),
        createGuest('cat', 0.64, 0.88, 0.072, 4.0, 50000000, 'arcade_dungeon')
    ];

    // Sistema de Check-in Activo en el Mostrador (ny ~ 0.68)
    const CHECKIN_SLOTS = [
        { nx: 0.41, ny: 0.685 },
        { nx: 0.50, ny: 0.695 },
        { nx: 0.59, ny: 0.685 }
    ];
    const CHECKIN_TYPES = ['ghost', 'raccoon', 'alien', 'grandpa', 'cat', 'bride'];
    const REQUEST_TYPES = ['key', 'cocktail', 'ecto', 'vip'];
    let checkinQueue = [];
    let checkinNextUid = 1;
    let checkinSpawnTimer = 5.5;

    // Orbe/Cristal VIP dorado
    let bonusOrb = null;
    let bonusTimer = 8;

    // Sistema de 3 Crisis en Tiempo Real
    const CRISIS_DEFS = {
        ghost_blackout: {
            id: 'ghost_blackout',
            title: 'APAGON FANTASMAL',
            desc: 'Ilumina con el cursor y toca los 5 fusibles espectrales para restaurar la energia.',
            duration: 24,
            target: 5,
            color: '#00f5ff'
        },
        zorgon_audit: {
            id: 'zorgon_audit',
            title: 'AUDITORIA DE ZORGON',
            desc: 'Intercepta los 5 drones escaner de Andromeda y sella sus documentos.',
            duration: 24,
            target: 5,
            color: '#39ff14'
        },
        quantum_pipes: {
            id: 'quantum_pipes',
            title: 'FUGA CUANTICA DE TUBERIAS',
            desc: 'Cierra las 5 valvulas con fuga de vapor ectoplasmico antes del colapso.',
            duration: 24,
            target: 5,
            color: '#ff006e'
        }
    };
    let activeCrisis = null;
    let crisisCooldownTimer = 55; // Nunca en los primeros 45s

    // Cinematica de Hiperespacio (Prestigio)
    let hyperspace = {
        active: false,
        t: 0,
        duration: 2.4,
        onComplete: null,
        stars: []
    };

    // -------------------------------------------------------------------------
    // Helpers de Estado y Audio Seguros
    // -------------------------------------------------------------------------
    function getHotelState() {
        return window.HotelState && typeof window.HotelState.getState === 'function'
            ? window.HotelState.getState()
            : null;
    }

    function getTotalRoomsCount(st) {
        if (window.HotelState && typeof window.HotelState.getTotalRooms === 'function') {
            return window.HotelState.getTotalRooms();
        }
        if (!st) return 0;
        const counts = (st.rooms && st.rooms.counts) || st.buildingCounts || {};
        return Object.values(counts).reduce((a, b) => a + (Number(b) || 0), 0);
    }

    function getRoomCountSafe(st, roomId) {
        if (window.HotelState && typeof window.HotelState.getRoomCount === 'function') {
            return window.HotelState.getRoomCount(roomId);
        }
        if (!st) return 0;
        if (st.rooms && st.rooms.counts && st.rooms.counts[roomId] !== undefined) {
            return st.rooms.counts[roomId];
        }
        if (st.buildingCounts && st.buildingCounts[roomId] !== undefined) {
            return st.buildingCounts[roomId];
        }
        return 0;
    }

    function getDayClockSafe(viewState, st) {
        if (viewState && typeof viewState === 'object' && viewState.dayClock) {
            return viewState.dayClock;
        }
        if (window.HotelState && typeof window.HotelState.getDayClock === 'function') {
            return window.HotelState.getDayClock();
        }
        if (st && st.dayClock) return st.dayClock;
        return { day: 1, phase: 'morning', progress: 0, phaseProgress: 0 };
    }

    function safeSfx(name, opts) {
        if (!window.AudioSys) return;
        if (typeof window.AudioSys.playSfx === 'function') {
            window.AudioSys.playSfx(name, opts);
        } else {
            const fallbackMap = {
                checkin_ok: 'playCoin',
                checkin_miss: 'playError',
                crisis_alarm: 'playCrit',
                crisis_clear: 'playWin',
                hyperspace_warp: 'playFanfare',
                orb_collect: 'playOrb'
            };
            const fn = fallbackMap[name];
            if (fn && typeof window.AudioSys[fn] === 'function') {
                window.AudioSys[fn]();
            }
        }
    }

    function emitEvent(name, detail) {
        try {
            window.dispatchEvent(new CustomEvent(name, { detail }));
        } catch (_) {
            // noop
        }
    }

    function isBlockingOverlayOpen(viewState) {
        if (viewState && typeof viewState === 'object' && viewState.hasModalOpen) return true;
        const ids = ['start-screen', 'rpg-modal', 'confirm-modal', 'save-modal', 'chapter-overlay'];
        for (let i = 0; i < ids.length; i++) {
            const el = document.getElementById(ids[i]);
            if (el && !el.classList.contains('hidden')) return true;
        }
        return false;
    }

    // -------------------------------------------------------------------------
    // Helpers de Mapeo Cover Exacto
    // -------------------------------------------------------------------------
    function updateImgRect() {
        if (!canvas) return;
        const cw = canvas.width;
        const ch = canvas.height;
        const iw = (bgLoaded && bgImg.naturalWidth > 0) ? bgImg.naturalWidth : 16;
        const ih = (bgLoaded && bgImg.naturalHeight > 0) ? bgImg.naturalHeight : 9;
        const canvasAspect = cw / ch;
        const imgAspect = iw / ih;

        if (canvasAspect > imgAspect) {
            const w = cw;
            const h = w / imgAspect;
            imgRect = { x: 0, y: (ch - h) * 0.5, w, h };
        } else {
            const h = ch;
            const w = h * imgAspect;
            imgRect = { x: (cw - w) * 0.5, y: 0, w, h };
        }
    }

    function normToCanvas(nx, ny) {
        return {
            x: imgRect.x + nx * imgRect.w,
            y: imgRect.y + ny * imgRect.h
        };
    }

    function canvasToNorm(cx, cy) {
        return {
            nx: (cx - imgRect.x) / (imgRect.w || 1),
            ny: (cy - imgRect.y) / (imgRect.h || 1)
        };
    }

    function getWorldScale() {
        return Math.max(0.55, Math.min(1.65, imgRect.w / 1280));
    }

    function pointInBox(nx, ny, box) {
        return nx >= box.x1 && nx <= box.x2 && ny >= box.y1 && ny <= box.y2;
    }

    function createGuest(id, nx, ny, speed, bob, unlockReq, buildingId) {
        return {
            id,
            nx,
            ny,
            targetNx: 0.46 + Math.random() * 0.14,
            targetNy: 0.72 + Math.random() * 0.08,
            speed,
            dir: Math.random() < 0.5 ? 1 : -1,
            bob,
            state: 'roam',
            stateTimer: 0,
            alpha: 1,
            droppedCoin: false,
            bubble: '',
            bubbleTtl: 0,
            unlockReq,
            buildingId
        };
    }

    // -------------------------------------------------------------------------
    // Inicializacion y Resize
    // -------------------------------------------------------------------------
    function initAmbientPools() {
        dustMotes = [];
        const colors = ['#ffe600', '#00f5ff', '#ff006e', '#ffffff'];
        for (let i = 0; i < 36; i++) {
            dustMotes.push({
                nx: Math.random(),
                ny: Math.random(),
                vx: (Math.random() - 0.5) * 0.012,
                vy: -0.006 - Math.random() * 0.014,
                size: 1.5 + Math.random() * 2.5,
                phase: Math.random() * Math.PI * 2,
                color: colors[i % colors.length]
            });
        }

        nightGhosts = [];
        for (let i = 0; i < 6; i++) {
            nightGhosts.push({
                nx: Math.random(),
                ny: 0.14 + Math.random() * 0.36,
                vx: (i % 2 === 0 ? 1 : -1) * (0.018 + Math.random() * 0.022),
                phase: Math.random() * Math.PI * 2,
                scale: 0.65 + Math.random() * 0.45
            });
        }
    }

    function init(callbacks) {
        if (typeof callbacks === 'function') {
            cb.onBonusClick = callbacks;
        } else if (callbacks && typeof callbacks === 'object') {
            cb.onBellClick = callbacks.onBellClick || null;
            cb.onBonusClick = callbacks.onBonusClick || null;
            cb.onHotspotClick = callbacks.onHotspotClick || null;
            cb.onCheckinServed = callbacks.onCheckinServed || null;
            cb.onCheckinMissed = callbacks.onCheckinMissed || null;
            cb.onCrisisStart = callbacks.onCrisisStart || null;
            cb.onCrisisProgress = callbacks.onCrisisProgress || null;
            cb.onCrisisEnd = callbacks.onCrisisEnd || null;
        }

        canvas = document.getElementById('lobby-canvas');
        if (!canvas) return;
        ctx = canvas.getContext('2d');

        const bgSourceEl = document.getElementById('lobby-bg-source');
        bgImg.onload = () => {
            bgLoaded = true;
            updateImgRect();
        };
        const targetSrc = (bgSourceEl && bgSourceEl.getAttribute('src'))
            ? bgSourceEl.getAttribute('src')
            : 'assets/lobby_bg.jpg';
        if (bgImg.src !== targetSrc) {
            bgImg.src = targetSrc;
        }
        if (bgImg.complete && bgImg.naturalWidth > 0) {
            bgLoaded = true;
        }

        if (dustMotes.length === 0) {
            initAmbientPools();
        }

        resize();

        if (!initialized) {
            initialized = true;
            window.addEventListener('resize', resize);
            canvas.addEventListener('mousemove', handleMouseMove);
            canvas.addEventListener('mouseleave', handleMouseLeave);
            canvas.addEventListener('click', handleClick);
        }
    }

    function resize() {
        if (!canvas) return;
        const parentW = canvas.parentElement ? canvas.parentElement.clientWidth : 0;
        const parentH = canvas.parentElement ? canvas.parentElement.clientHeight : 0;
        const w = Math.max(320, Math.floor(parentW || window.innerWidth));
        const h = Math.max(240, Math.floor(parentH || window.innerHeight));

        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
        updateImgRect();
    }

    // -------------------------------------------------------------------------
    // Interaccion: Hover & Click
    // -------------------------------------------------------------------------
    function getCanvasMousePos(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / (rect.width || 1);
        const scaleY = canvas.height / (rect.height || 1);
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    function findCrisisTargetAt(mx, my) {
        if (!activeCrisis) return -1;
        const scale = getWorldScale();
        const hitR = Math.max(34, 42 * scale);
        for (let i = 0; i < activeCrisis.targets.length; i++) {
            const t = activeCrisis.targets[i];
            if (t.resolved) continue;
            const p = normToCanvas(t.nx, t.ny);
            if (Math.hypot(mx - p.x, my - p.y) <= hitR) {
                return i;
            }
        }
        return -1;
    }

    function findCheckinGuestAt(mx, my) {
        const scale = getWorldScale();
        const hitR = Math.max(32, 38 * scale);
        for (let i = checkinQueue.length - 1; i >= 0; i--) {
            const g = checkinQueue[i];
            if (g.state !== 'waiting') continue;
            const p = normToCanvas(g.nx, g.ny);
            if (Math.hypot(mx - p.x, my - (p.y - 16 * scale)) <= hitR) {
                return g;
            }
        }
        return null;
    }

    function updateHoverState() {
        if (!mouseCanvas.inside || hyperspace.active) {
            hoveredHotspot = null;
            hoveredBonus = false;
            hoveredCheckinUid = null;
            hoveredCrisisTargetIdx = -1;
            if (canvas) canvas.style.cursor = 'default';
            return;
        }

        // Prioridad 1: Objetivos de Crisis activa
        const crisisIdx = findCrisisTargetAt(mouseCanvas.x, mouseCanvas.y);
        hoveredCrisisTargetIdx = crisisIdx;
        if (crisisIdx >= 0) {
            hoveredHotspot = null;
            hoveredBonus = false;
            hoveredCheckinUid = null;
            canvas.style.cursor = 'crosshair';
            return;
        }

        // Prioridad 2: Huesped esperando Check-in
        const checkinHit = findCheckinGuestAt(mouseCanvas.x, mouseCanvas.y);
        hoveredCheckinUid = checkinHit ? checkinHit.uid : null;
        if (checkinHit) {
            hoveredHotspot = null;
            hoveredBonus = false;
            canvas.style.cursor = 'pointer';
            return;
        }

        // Prioridad 3: Orbe VIP dorado
        if (bonusOrb) {
            const dist = Math.hypot(mouseCanvas.x - bonusOrb.x, mouseCanvas.y - bonusOrb.y);
            if (dist < 42 * getWorldScale()) {
                hoveredBonus = true;
                hoveredHotspot = null;
                canvas.style.cursor = 'pointer';
                return;
            }
        }
        hoveredBonus = false;

        // Prioridad 4: Hotspots del mundo
        const { nx, ny } = canvasToNorm(mouseCanvas.x, mouseCanvas.y);
        let found = null;
        let rectIdx = 0;

        for (let i = 0; i < HOTSPOTS.length; i++) {
            const hs = HOTSPOTS[i];
            for (let r = 0; r < hs.rects.length; r++) {
                if (pointInBox(nx, ny, hs.rects[r])) {
                    found = hs;
                    rectIdx = r;
                    break;
                }
            }
            if (found) break;
        }

        if (found !== hoveredHotspot || rectIdx !== hoveredRectIndex) {
            hoveredHotspot = found;
            hoveredRectIndex = rectIdx;
            hoverAnim = 0;
        }
        canvas.style.cursor = hoveredHotspot ? 'pointer' : 'default';
    }

    function handleMouseMove(e) {
        const pos = getCanvasMousePos(e);
        mouseCanvas.x = pos.x;
        mouseCanvas.y = pos.y;
        mouseCanvas.inside = true;
        updateHoverState();
    }

    function handleMouseLeave() {
        mouseCanvas.inside = false;
        hoveredHotspot = null;
        hoveredBonus = false;
        hoveredCheckinUid = null;
        hoveredCrisisTargetIdx = -1;
        if (canvas) canvas.style.cursor = 'default';
    }

    function triggerBellFallback(clientX, clientY) {
        if (cb.onBellClick) {
            cb.onBellClick(clientX, clientY);
        } else {
            const bellBtn = document.getElementById('main-bell-btn');
            if (bellBtn) bellBtn.click();
        }
    }

    function handleClick(e) {
        if (hyperspace.active) return;
        const pos = getCanvasMousePos(e);
        const mx = pos.x;
        const my = pos.y;

        // 1. Objetivos de Crisis en Tiempo Real
        if (activeCrisis) {
            const idx = findCrisisTargetAt(mx, my);
            if (idx >= 0) {
                hitCrisisTarget(idx);
                return;
            }
        }

        // 2. Check-in Activo en el Mostrador
        const checkinHit = findCheckinGuestAt(mx, my);
        if (checkinHit) {
            serveCheckinGuest(checkinHit.uid, false);
            return;
        }

        // 3. Orbe VIP dorado
        if (bonusOrb) {
            const hitRadius = Math.max(36, 42 * getWorldScale());
            const dist = Math.hypot(mx - bonusOrb.x, my - bonusOrb.y);
            if (dist < hitRadius) {
                spawnResourceParticles('coins', bonusOrb.x, bonusOrb.y, 12);
                spawnRing(bonusOrb.x, bonusOrb.y, '#ffe600', 92);
                triggerShake(0.22, 6);
                triggerHitStop(36);
                bonusOrb = null;
                bonusTimer = 13 + Math.random() * 12;
                if (cb.onBonusClick) cb.onBonusClick(e.clientX, e.clientY);
                return;
            }
        }

        const { nx, ny } = canvasToNorm(mx, my);

        // 4. Campana o Mostrador
        if (pointInBox(nx, ny, BELL_CLICK_BOX)) {
            pulseBell('#ffe600', false);
            triggerBellFallback(e.clientX, e.clientY);
            return;
        }

        // 5. Otros Hotspots del mundo
        for (let i = 0; i < HOTSPOTS.length; i++) {
            const hs = HOTSPOTS[i];
            if (hs.action === 'bell') continue;
            for (let r = 0; r < hs.rects.length; r++) {
                if (pointInBox(nx, ny, hs.rects[r])) {
                    spawnBurst(mx, my, hs.color, 14);
                    spawnRing(mx, my, hs.color, 68);
                    if (cb.onHotspotClick) cb.onHotspotClick(hs.action);
                    return;
                }
            }
        }

        // 6. Tap ambiental fuera de hotspots
        spawnBurst(mx, my, '#00f5ff', 7);
        spawnRing(mx, my, '#00f5ff', 42);
    }

    // -------------------------------------------------------------------------
    // VFX Publicos y Privados (Juice)
    // -------------------------------------------------------------------------
    function spawnBurst(x, y, color = '#ffe600', count = 12) {
        if (particles.length > 300) {
            particles.splice(0, Math.min(particles.length, count));
        }
        for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
            const spd = 55 + Math.random() * 155;
            particles.push({
                x,
                y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 45,
                size: 3 + Math.random() * 4.5,
                color,
                life: 0.52 + Math.random() * 0.45,
                maxLife: 1.0
            });
        }
    }

    function spawnRing(x, y, color = '#00f5ff', maxR = 72) {
        rings.push({ x, y, r: 10, maxR, color, life: 0.46, maxLife: 0.46 });
    }

    function triggerHitStop(durationMs = 45) {
        const sec = Math.max(0.015, Math.min(0.18, (Number(durationMs) || 45) / 1000));
        hitStopTimer = Math.max(hitStopTimer, sec);
        hitStopFlash = 1.0;
    }

    function triggerShake(duration = 0.16, intensity = 4) {
        shakeTime = Math.max(shakeTime, duration);
        shakeIntensity = Math.max(shakeIntensity, intensity);
    }

    function spawnCanvasFloatText(x, y, text, color = '#ffe600') {
        if (!canvas || !text) return;
        const bp = normToCanvas(BELL_NORM.nx, BELL_NORM.ny);
        const fx = (x === undefined || x === null) ? bp.x : x;
        const fy = (y === undefined || y === null) ? (bp.y - 26 * getWorldScale()) : y;
        if (floatTexts.length > 36) floatTexts.shift();
        floatTexts.push({
            x: fx,
            y: fy,
            vy: -56 - Math.random() * 20,
            text: String(text),
            color: color || '#ffe600',
            life: 1.15,
            maxLife: 1.15
        });
    }

    function pulseBell(color = '#ffe600', isCrit = false) {
        if (!canvas) return;
        const bp = normToCanvas(BELL_NORM.nx, BELL_NORM.ny);
        bellSquash = isCrit ? 0.58 : 0.36;
        bellSquashVel = isCrit ? -6.8 : -4.8;
        bellFlash = isCrit ? 1.0 : 0.7;

        spawnBurst(bp.x, bp.y - 6 * getWorldScale(), color, isCrit ? 26 : 14);
        spawnRing(bp.x, bp.y, color, isCrit ? 118 : 74);
        if (isCrit) {
            spawnRing(bp.x, bp.y, '#ff006e', 90);
            triggerShake(0.24, 7);
            triggerHitStop(45);
        }
    }

    function pulseCenter(color, isCrit = false) {
        pulseBell(color, isCrit);
    }

    function spawnResourceParticles(resourceType = 'coins', x, y, count = 5) {
        if (!canvas) return;
        const cfg = RESOURCE_COLORS[resourceType] || RESOURCE_COLORS.coins;
        const bellPos = normToCanvas(BELL_NORM.nx, BELL_NORM.ny);
        const startX = (x === undefined || x === null) ? bellPos.x : x;
        const startY = (y === undefined || y === null) ? (bellPos.y - 10 * getWorldScale()) : y;
        const n = Math.max(1, Math.min(20, Math.round(count || 5)));

        spawnBurst(startX, startY, cfg.main, Math.min(18, n + 4));

        if (flyingCoins.length > 85) {
            flyingCoins.splice(0, flyingCoins.length - 65);
        }

        for (let i = 0; i < n; i++) {
            const ox = (Math.random() - 0.5) * 34;
            const oy = (Math.random() - 0.5) * 18;
            const sx = startX + ox;
            const sy = startY + oy;
            const tx = cfg.targetX + (Math.random() - 0.5) * 18;
            const ty = cfg.targetY + (Math.random() - 0.5) * 12;
            const midX = (sx + tx) * 0.5 + (Math.random() - 0.5) * 170;
            const midY = Math.min(sy, ty) - (75 + Math.random() * 130);

            flyingCoins.push({
                sx,
                sy,
                cx: midX,
                cy: midY,
                tx,
                ty,
                t: 0,
                duration: 0.58 + Math.random() * 0.34,
                spin: Math.random() * Math.PI * 2,
                spinSpeed: 11 + Math.random() * 9,
                size: 5.5 + Math.random() * 3,
                mainColor: cfg.main,
                glowColor: cfg.glow,
                rimColor: cfg.rim,
                shape: resourceType === 'ectoplasm' ? 'diamond'
                    : (resourceType === 'reputation' ? 'star'
                    : (resourceType === 'masterKeys' || resourceType === 'masterkeys' ? 'hex' : 'coin'))
            });
        }
    }

    function spawnFlyingCoins(x, y, count = 3) {
        spawnResourceParticles('coins', x, y, count);
    }

    // -------------------------------------------------------------------------
    // Sistema de Check-in Activo en el Mostrador
    // -------------------------------------------------------------------------
    function getCheckinQueue() {
        return checkinQueue.map((g) => ({
            uid: g.uid,
            guestType: g.guestType,
            requestType: g.requestType,
            state: g.state,
            patience: g.patience,
            maxPatience: g.maxPatience,
            nx: g.nx,
            ny: g.ny
        }));
    }

    function spawnCheckinGuest(phase) {
        // Buscar un slot libre en el mostrador
        const occupied = new Set(checkinQueue.filter((g) => g.state === 'arriving' || g.state === 'waiting').map((g) => g.slotIdx));
        const freeSlots = [];
        for (let i = 0; i < CHECKIN_SLOTS.length; i++) {
            if (!occupied.has(i)) freeSlots.push(i);
        }
        if (freeSlots.length === 0) return;

        const slotIdx = freeSlots[Math.floor(Math.random() * freeSlots.length)];
        const slot = CHECKIN_SLOTS[slotIdx];
        const fromLeft = Math.random() < 0.5;
        const guestType = CHECKIN_TYPES[Math.floor(Math.random() * CHECKIN_TYPES.length)];
        const requestType = phase === 'night' || phase === 'cosmic67'
            ? (Math.random() < 0.45 ? 'ecto' : REQUEST_TYPES[Math.floor(Math.random() * REQUEST_TYPES.length)])
            : REQUEST_TYPES[Math.floor(Math.random() * REQUEST_TYPES.length)];
        const maxPatience = 14 + Math.random() * 6; // 14s..20s

        checkinQueue.push({
            uid: `chk_${checkinNextUid++}`,
            slotIdx,
            guestType,
            requestType,
            nx: fromLeft ? 0.08 : 0.92,
            ny: 0.78 + Math.random() * 0.06,
            targetNx: slot.nx,
            targetNy: slot.ny,
            dir: fromLeft ? 1 : -1,
            bob: Math.random() * Math.PI * 2,
            state: 'arriving', // 'arriving' | 'waiting' | 'leaving_happy' | 'leaving_mad'
            patience: maxPatience,
            maxPatience,
            waitElapsed: 0,
            alpha: 0.05
        });
    }

    function serveCheckinGuest(uid, isAuto = false) {
        let g = null;
        if (uid) {
            g = checkinQueue.find((item) => item.uid === uid && item.state === 'waiting');
        } else {
            g = checkinQueue.find((item) => item.state === 'waiting');
        }
        if (!g) return false;

        const st = getHotelState();
        const gps = window.HotelState && typeof window.HotelState.getTotalGPS === 'function'
            ? window.HotelState.getTotalGPS()
            : 0;
        const clickVal = window.HotelState && typeof window.HotelState.getClickYield === 'function'
            ? window.HotelState.getClickYield(false)
            : 2;
        const dayClock = getDayClockSafe(null, st);

        const ratio = g.patience / (g.maxPatience || 16);
        const perfect = ratio >= 0.55;
        const mult = (perfect ? 1.5 : 1.0) * (dayClock.phase === 'cosmic67' ? 1.67 : 1.0);

        const rewardCoins = Math.round(Math.max(25, (gps * 6 + clickVal * 6 + 20) * mult));
        const rewardRep = Math.max(1, Math.round((perfect ? 3 : 1) * (dayClock.phase === 'cosmic67' ? 2 : 1)));
        const rewardEcto = (g.requestType === 'ecto' || g.guestType === 'ghost' || dayClock.phase === 'night' || dayClock.phase === 'cosmic67')
            ? Math.max(1, Math.round((perfect ? 2 : 1) * (dayClock.phase === 'cosmic67' ? 2 : 1)))
            : 0;

        g.state = 'leaving_happy';
        const door = DOORS_NORM[Math.floor(Math.random() * DOORS_NORM.length)];
        g.targetNx = door.nx;
        g.targetNy = door.ny + 0.06;

        const gp = normToCanvas(g.nx, g.ny);
        const scale = getWorldScale();

        // VFX diferenciados por recurso
        spawnResourceParticles('coins', gp.x, gp.y - 18 * scale, perfect ? 6 : 4);
        spawnResourceParticles('reputation', gp.x - 10 * scale, gp.y - 24 * scale, perfect ? 4 : 2);
        if (rewardEcto > 0) {
            spawnResourceParticles('ectoplasm', gp.x + 10 * scale, gp.y - 24 * scale, 3);
        }
        spawnRing(gp.x, gp.y - 10 * scale, perfect ? '#39ff14' : '#00f5ff', 64);

        const fmtCoins = window.HotelState && typeof window.HotelState.formatNumber === 'function'
            ? window.HotelState.formatNumber(rewardCoins)
            : String(rewardCoins);
        spawnCanvasFloatText(
            gp.x,
            gp.y - 42 * scale,
            perfect ? `PERFECTO! +${fmtCoins}$` : `+${fmtCoins}$ +${rewardRep} REP`,
            perfect ? '#39ff14' : '#00f5ff'
        );

        if (!isAuto) {
            triggerHitStop(32);
            safeSfx('checkin_ok');
        } else {
            const bellPos = normToCanvas(BELL_NORM.nx, BELL_NORM.ny);
            autoBeams.push({
                x1: bellPos.x,
                y1: bellPos.y - 8 * scale,
                x2: gp.x,
                y2: gp.y - 18 * scale,
                life: 0.35,
                maxLife: 0.35
            });
        }

        const payload = {
            uid: g.uid,
            guestType: g.guestType,
            rewardCoins,
            rewardRep,
            rewardEcto,
            perfect,
            auto: isAuto,
            x: gp.x,
            y: gp.y
        };

        if (cb.onCheckinServed) {
            cb.onCheckinServed(payload);
        } else if (window.HotelState && typeof window.HotelState.addResource === 'function') {
            window.HotelState.addResource('coins', rewardCoins, { source: 'checkin' });
            window.HotelState.addResource('reputation', rewardRep, { source: 'checkin' });
            if (rewardEcto > 0) window.HotelState.addResource('ectoplasm', rewardEcto, { source: 'checkin' });
        }

        emitEvent('h67:checkin-served', {
            uid: g.uid,
            guestType: g.guestType,
            rewardCoins,
            rewardRep,
            rewardEcto,
            perfect
        });

        return true;
    }

    function updateCheckinQueue(dt, st, dayClock, isFrenzy) {
        const activeWaiting = checkinQueue.filter((g) => g.state === 'arriving' || g.state === 'waiting').length;
        const spawnSpeed = (dayClock.phase === 'cosmic67' ? 1.5 : 1.0) * (isFrenzy ? 1.35 : 1.0);

        if (activeWaiting < CHECKIN_SLOTS.length && !hyperspace.active) {
            checkinSpawnTimer -= dt * spawnSpeed;
            if (checkinSpawnTimer <= 0) {
                spawnCheckinGuest(dayClock.phase);
                checkinSpawnTimer = 8.5 + Math.random() * 6.5;
            }
        }

        const autoEnabled = !!(
            st &&
            st.prestige &&
            st.prestige.constellation &&
            st.prestige.constellation.auto_checkins > 0 &&
            (!st.prestige.automatorsEnabled || st.prestige.automatorsEnabled.checkins !== false)
        );

        for (let i = checkinQueue.length - 1; i >= 0; i--) {
            const g = checkinQueue[i];
            g.bob += dt * (g.state === 'waiting' ? 3.5 : 6.5);

            if (g.state === 'arriving') {
                g.alpha = Math.min(1, g.alpha + dt * 2.8);
                const dx = g.targetNx - g.nx;
                const dy = g.targetNy - g.ny;
                const dist = Math.hypot(dx, dy);
                if (dist < 0.012) {
                    g.nx = g.targetNx;
                    g.ny = g.targetNy;
                    g.state = 'waiting';
                    g.waitElapsed = 0;
                } else {
                    const step = 0.14 * dt;
                    g.nx += (dx / dist) * Math.min(step, dist);
                    g.ny += (dy / dist) * Math.min(step, dist);
                    g.dir = dx >= 0 ? 1 : -1;
                }
            } else if (g.state === 'waiting') {
                g.patience -= dt;
                g.waitElapsed += dt;

                // Automatizador de constelacion auto_checkins
                if (autoEnabled && g.waitElapsed >= 1.1) {
                    serveCheckinGuest(g.uid, true);
                    continue;
                }

                if (g.patience <= 0) {
                    g.state = 'leaving_mad';
                    g.targetNx = g.nx < 0.5 ? 0.04 : 0.96;
                    g.targetNy = 0.85;
                    const gp = normToCanvas(g.nx, g.ny);
                    spawnCanvasFloatText(gp.x, gp.y - 36 * getWorldScale(), 'SIN ATENDER!', '#ff006e');
                    safeSfx('checkin_miss');
                    if (cb.onCheckinMissed) {
                        cb.onCheckinMissed({ uid: g.uid, guestType: g.guestType });
                    }
                }
            } else {
                // leaving_happy | leaving_mad
                const dx = g.targetNx - g.nx;
                const dy = g.targetNy - g.ny;
                const dist = Math.hypot(dx, dy);
                if (dist < 0.025) {
                    g.alpha -= dt * 3.2;
                    if (g.alpha <= 0) {
                        checkinQueue.splice(i, 1);
                    }
                } else {
                    const step = 0.16 * dt;
                    g.nx += (dx / dist) * Math.min(step, dist);
                    g.ny += (dy / dist) * Math.min(step, dist);
                    g.dir = dx >= 0 ? 1 : -1;
                }
            }
        }
    }

    function drawVectorRequestIcon(type, x, y, r) {
        ctx.save();
        ctx.translate(x, y);
        if (type === 'key') {
            ctx.strokeStyle = '#ffe600';
            ctx.fillStyle = '#ffe600';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(-r * 0.35, 0, r * 0.38, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(r * 0.8, 0);
            ctx.moveTo(r * 0.45, 0);
            ctx.lineTo(r * 0.45, r * 0.35);
            ctx.moveTo(r * 0.75, 0);
            ctx.lineTo(r * 0.75, r * 0.35);
            ctx.stroke();
        } else if (type === 'cocktail') {
            ctx.strokeStyle = '#ff006e';
            ctx.fillStyle = '#00f5ff';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-r * 0.65, -r * 0.55);
            ctx.lineTo(r * 0.65, -r * 0.55);
            ctx.lineTo(0, r * 0.1);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, r * 0.1);
            ctx.lineTo(0, r * 0.65);
            ctx.moveTo(-r * 0.4, r * 0.65);
            ctx.lineTo(r * 0.4, r * 0.65);
            ctx.stroke();
        } else if (type === 'ecto') {
            ctx.fillStyle = '#39ff14';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(0, -r * 0.75);
            ctx.lineTo(r * 0.6, 0);
            ctx.lineTo(0, r * 0.75);
            ctx.lineTo(-r * 0.6, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else {
            // vip crown
            ctx.fillStyle = '#ffe600';
            ctx.strokeStyle = '#ff006e';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-r * 0.7, r * 0.45);
            ctx.lineTo(-r * 0.7, -r * 0.35);
            ctx.lineTo(-r * 0.25, r * 0.05);
            ctx.lineTo(0, -r * 0.55);
            ctx.lineTo(r * 0.25, r * 0.05);
            ctx.lineTo(r * 0.7, -r * 0.35);
            ctx.lineTo(r * 0.7, r * 0.45);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawCheckinGuests() {
        const worldScale = getWorldScale();
        for (let i = 0; i < checkinQueue.length; i++) {
            const g = checkinQueue[i];
            if (g.alpha <= 0.02) continue;
            const pos = normToCanvas(g.nx, g.ny);
            const depthScale = (0.82 + (g.ny - 0.55) * 0.95) * worldScale * 1.15;
            const drawX = Math.round(pos.x);
            const drawY = Math.round(pos.y + Math.sin(g.bob) * 4 * worldScale);
            const isHovered = hoveredCheckinUid === g.uid;

            ctx.save();
            ctx.globalAlpha = g.alpha;

            // Sombra + anillo clickeable si espera en mostrador
            if (g.state === 'waiting') {
                const ratio = Math.max(0, g.patience / (g.maxPatience || 16));
                const ringCol = ratio > 0.5 ? '#39ff14' : (ratio > 0.25 ? '#ffe600' : '#ff006e');
                const pulse = 1 + Math.sin(sceneTime * (ratio < 0.3 ? 14 : 6)) * 0.1;

                ctx.strokeStyle = isHovered ? '#ffffff' : ringCol;
                ctx.lineWidth = isHovered ? 3 : 2;
                ctx.beginPath();
                ctx.ellipse(drawX, pos.y + 15 * depthScale, 20 * depthScale * pulse, 7.5 * depthScale * pulse, 0, 0, Math.PI * 2);
                ctx.stroke();
            }

            ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
            ctx.beginPath();
            ctx.ellipse(drawX, pos.y + 15 * depthScale, 15 * depthScale, 5.5 * depthScale, 0, 0, Math.PI * 2);
            ctx.fill();

            drawLowPolyGuest({ id: g.guestType }, drawX, drawY, g.dir, depthScale * (isHovered ? 1.08 : 1.0));

            // Burbuja de pedido vectorial y barra de paciencia
            if (g.state === 'waiting') {
                const ratio = Math.max(0, Math.min(1, g.patience / (g.maxPatience || 16)));
                const bx = drawX;
                const by = drawY - 46 * depthScale;
                const bw = 38 * worldScale;
                const bh = 28 * worldScale;

                // Burbuja PS1
                ctx.fillStyle = isHovered ? 'rgba(0, 48, 72, 0.96)' : 'rgba(13, 3, 32, 0.92)';
                ctx.strokeStyle = isHovered ? '#ffe600' : '#00f5ff';
                ctx.lineWidth = isHovered ? 2.4 : 1.8;
                ctx.fillRect(bx - bw * 0.5, by - bh * 0.5, bw, bh);
                ctx.strokeRect(bx - bw * 0.5, by - bh * 0.5, bw, bh);

                // Triangulo apuntando al huesped
                ctx.beginPath();
                ctx.moveTo(bx - 5 * worldScale, by + bh * 0.5);
                ctx.lineTo(bx + 5 * worldScale, by + bh * 0.5);
                ctx.lineTo(bx, by + bh * 0.5 + 6 * worldScale);
                ctx.closePath();
                ctx.fill();

                drawVectorRequestIcon(g.requestType, bx, by, 10 * worldScale);

                // Barra de paciencia encima de la burbuja
                const barW = 42 * worldScale;
                const barH = 5.5 * worldScale;
                const barX = bx - barW * 0.5;
                const barY = by - bh * 0.5 - 10 * worldScale;
                const barColor = ratio > 0.5 ? '#39ff14' : (ratio > 0.25 ? '#ffe600' : '#ff006e');

                ctx.fillStyle = 'rgba(8, 0, 20, 0.9)';
                ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
                ctx.fillStyle = barColor;
                ctx.fillRect(barX, barY, barW * ratio, barH);
            }

            ctx.restore();
        }
    }

    // -------------------------------------------------------------------------
    // Sistema de 3 Crisis en Tiempo Real
    // -------------------------------------------------------------------------
    function buildCrisisTargets(crisisId, count) {
        const targets = [];
        if (crisisId === 'ghost_blackout') {
            const spots = [
                { nx: 0.16, ny: 0.34 },
                { nx: 0.32, ny: 0.22 },
                { nx: 0.50, ny: 0.30 },
                { nx: 0.72, ny: 0.25 },
                { nx: 0.86, ny: 0.44 }
            ];
            for (let i = 0; i < count; i++) {
                const s = spots[i % spots.length];
                targets.push({
                    nx: s.nx + (Math.random() - 0.5) * 0.05,
                    ny: s.ny + (Math.random() - 0.5) * 0.05,
                    baseNx: s.nx,
                    baseNy: s.ny,
                    phase: Math.random() * Math.PI * 2,
                    resolved: false
                });
            }
        } else if (crisisId === 'zorgon_audit') {
            for (let i = 0; i < count; i++) {
                targets.push({
                    nx: 0.14 + (i * 0.17),
                    ny: 0.20 + (i % 2) * 0.16,
                    vx: (i % 2 === 0 ? 1 : -1) * (0.065 + Math.random() * 0.03),
                    phase: Math.random() * Math.PI * 2,
                    resolved: false
                });
            }
        } else {
            // quantum_pipes
            const valves = [
                { nx: 0.14, ny: 0.20 },
                { nx: 0.29, ny: 0.14 },
                { nx: 0.50, ny: 0.18 },
                { nx: 0.71, ny: 0.16 },
                { nx: 0.87, ny: 0.28 }
            ];
            for (let i = 0; i < count; i++) {
                const v = valves[i % valves.length];
                targets.push({
                    nx: v.nx,
                    ny: v.ny,
                    phase: Math.random() * Math.PI * 2,
                    angle: 0,
                    resolved: false
                });
            }
        }
        return targets;
    }

    function startCrisis(crisisId) {
        if (activeCrisis || hyperspace.active) return false;
        const keys = Object.keys(CRISIS_DEFS);
        const chosenId = (crisisId && CRISIS_DEFS[crisisId])
            ? crisisId
            : keys[Math.floor(Math.random() * keys.length)];
        const def = CRISIS_DEFS[chosenId];

        activeCrisis = {
            id: def.id,
            title: def.title,
            desc: def.desc,
            duration: def.duration,
            timeLeft: def.duration,
            target: def.target,
            progress: 0,
            color: def.color,
            targets: buildCrisisTargets(def.id, def.target)
        };

        if (window.HotelState && window.HotelState.runtime) {
            window.HotelState.runtime.activeCrisis = getActiveCrisis();
        }

        triggerShake(0.35, 8);
        safeSfx('crisis_alarm');
        if (window.AudioSys && typeof window.AudioSys.setMusicLayer === 'function') {
            window.AudioSys.setMusicLayer('crisis');
        }

        const payload = {
            id: activeCrisis.id,
            title: activeCrisis.title,
            desc: activeCrisis.desc,
            duration: activeCrisis.duration,
            target: activeCrisis.target
        };

        if (cb.onCrisisStart) cb.onCrisisStart(payload);
        emitEvent('h67:crisis-start', payload);
        return true;
    }

    function hitCrisisTarget(idx) {
        if (!activeCrisis) return false;
        const t = activeCrisis.targets[idx];
        if (!t || t.resolved) return false;

        t.resolved = true;
        activeCrisis.progress++;

        const p = normToCanvas(t.nx, t.ny);
        spawnBurst(p.x, p.y, activeCrisis.color, 20);
        spawnRing(p.x, p.y, '#ffffff', 84);
        triggerHitStop(38);
        triggerShake(0.14, 4);

        const label = activeCrisis.id === 'ghost_blackout'
            ? 'FUSIBLE OK!'
            : (activeCrisis.id === 'zorgon_audit' ? 'APROBADO!' : 'VALVULA SELLADA!');
        spawnCanvasFloatText(p.x, p.y - 20 * getWorldScale(), label, activeCrisis.color);
        safeSfx('checkin_ok');

        if (window.HotelState && window.HotelState.runtime) {
            window.HotelState.runtime.activeCrisis = getActiveCrisis();
        }

        if (cb.onCrisisProgress) {
            cb.onCrisisProgress({
                id: activeCrisis.id,
                progress: activeCrisis.progress,
                target: activeCrisis.target,
                timeLeft: activeCrisis.timeLeft
            });
        }

        if (activeCrisis.progress >= activeCrisis.target) {
            resolveCrisis(activeCrisis.id, true);
        }
        return true;
    }

    function clickCrisisAction() {
        if (!activeCrisis) return false;
        const idx = activeCrisis.targets.findIndex((t) => !t.resolved);
        if (idx < 0) return false;
        return hitCrisisTarget(idx);
    }

    function resolveCrisis(crisisId, success = true) {
        if (!activeCrisis) return false;
        if (crisisId && activeCrisis.id !== crisisId) return false;

        const finished = activeCrisis;
        activeCrisis = null;

        const st = getHotelState();
        const isDoubleCrisis = st && st.prestige && st.prestige.activeChallenge === 'ch_double_crisis';
        crisisCooldownTimer = isDoubleCrisis ? (42 + Math.random() * 20) : (78 + Math.random() * 34);

        if (window.HotelState && window.HotelState.runtime) {
            window.HotelState.runtime.activeCrisis = null;
        }

        let rewards = null;
        if (success) {
            const gps = window.HotelState && typeof window.HotelState.getTotalGPS === 'function'
                ? window.HotelState.getTotalGPS()
                : 0;
            const rawClick = window.HotelState && typeof window.HotelState.getClickYield === 'function'
                ? window.HotelState.getClickYield(false)
                : 5;
            const clickVal = rawClick && typeof rawClick === 'object' ? (rawClick.value || 5) : (Number(rawClick) || 5);
            rewards = {
                coins: Math.round(Math.max(250, gps * 35 + clickVal * 25)),
                reputation: 15,
                ectoplasm: finished.id === 'ghost_blackout' || finished.id === 'quantum_pipes' ? 12 : 6,
                masterKeys: 1
            };

            const center = normToCanvas(0.5, 0.42);
            spawnResourceParticles('coins', center.x, center.y, 10);
            spawnResourceParticles('reputation', center.x - 40, center.y, 6);
            spawnResourceParticles('ectoplasm', center.x + 40, center.y, 6);
            spawnResourceParticles('masterKeys', center.x, center.y - 25, 4);
            spawnCanvasFloatText(center.x, center.y - 40, 'CRISIS SUPERADA! +1 LLAVE', '#39ff14');
            triggerShake(0.28, 6);
            safeSfx('crisis_clear');
        } else {
            const center = normToCanvas(0.5, 0.42);
            spawnCanvasFloatText(center.x, center.y, 'CRISIS FALLIDA', '#ff006e');
            triggerShake(0.32, 7);
            safeSfx('checkin_miss');
        }

        if (window.HotelState && typeof window.HotelState.getState === 'function') {
            const st = window.HotelState.getState();
            if (st && st.stats) {
                if (success) st.stats.crisesDefeated = (st.stats.crisesDefeated || 0) + 1;
                else st.stats.crisesFailed = (st.stats.crisesFailed || 0) + 1;
            }
        }

        const payload = { id: finished.id, success, rewards };
        if (cb.onCrisisEnd) {
            cb.onCrisisEnd(payload);
        } else if (success && rewards && window.HotelState && typeof window.HotelState.addResource === 'function') {
            window.HotelState.addResource('coins', rewards.coins, { source: 'crisis' });
            window.HotelState.addResource('reputation', rewards.reputation, { source: 'crisis' });
            window.HotelState.addResource('ectoplasm', rewards.ectoplasm, { source: 'crisis' });
            window.HotelState.addResource('masterKeys', rewards.masterKeys, { source: 'crisis' });
        }

        emitEvent('h67:crisis-end', payload);
        return true;
    }

    function getActiveCrisis() {
        if (!activeCrisis) return null;
        return {
            id: activeCrisis.id,
            title: activeCrisis.title,
            desc: activeCrisis.desc,
            duration: activeCrisis.duration,
            timeLeft: activeCrisis.timeLeft,
            progress: activeCrisis.progress,
            target: activeCrisis.target
        };
    }

    function updateCrisis(dt, st, viewState) {
        if (hyperspace.active) return;

        if (!activeCrisis) {
            elapsedActiveTime += dt;
            const playSec = (st && st.stats && st.stats.playTimeSec) ? Math.max(st.stats.playTimeSec, elapsedActiveTime) : elapsedActiveTime;
            // Nunca en los primeros 45s ni durante modales
            if (playSec >= 45 && !isBlockingOverlayOpen(viewState)) {
                crisisCooldownTimer -= dt;
                if (crisisCooldownTimer <= 0) {
                    startCrisis();
                }
            }
            return;
        }

        activeCrisis.timeLeft -= dt;

        // Actualizar movimiento de objetivos
        for (let i = 0; i < activeCrisis.targets.length; i++) {
            const t = activeCrisis.targets[i];
            if (t.resolved) continue;
            t.phase += dt * 4.5;
            if (activeCrisis.id === 'ghost_blackout') {
                t.nx = t.baseNx + Math.sin(t.phase * 0.7) * 0.025;
                t.ny = t.baseNy + Math.cos(t.phase) * 0.02;
            } else if (activeCrisis.id === 'zorgon_audit') {
                t.nx += t.vx * dt;
                if (t.nx < 0.10) { t.nx = 0.10; t.vx = Math.abs(t.vx); }
                if (t.nx > 0.90) { t.nx = 0.90; t.vx = -Math.abs(t.vx); }
                t.ny += Math.sin(t.phase) * 0.012 * dt;
            } else if (activeCrisis.id === 'quantum_pipes') {
                t.angle += dt * 3.2;
                // Vapor ectoplasmico continuo
                if (Math.random() < 0.35) {
                    const p = normToCanvas(t.nx, t.ny);
                    particles.push({
                        x: p.x + (Math.random() - 0.5) * 10,
                        y: p.y + 8,
                        vx: (Math.random() - 0.5) * 40,
                        vy: 55 + Math.random() * 65,
                        size: 4 + Math.random() * 4,
                        color: Math.random() < 0.5 ? '#39ff14' : '#ff006e',
                        life: 0.45,
                        maxLife: 0.45
                    });
                }
            }
        }

        if (window.HotelState && window.HotelState.runtime) {
            window.HotelState.runtime.activeCrisis = getActiveCrisis();
        }

        if (activeCrisis.timeLeft <= 0) {
            resolveCrisis(activeCrisis.id, false);
        }
    }

    function drawActiveCrisis() {
        if (!activeCrisis) return;
        const w = canvas.width;
        const h = canvas.height;
        const scale = getWorldScale();

        ctx.save();

        if (activeCrisis.id === 'ghost_blackout') {
            // Oscurece el vestibulo con linterna siguiendo el cursor
            const darkness = Math.max(0.28, 0.86 - (activeCrisis.progress / activeCrisis.target) * 0.55);
            const lx = mouseCanvas.inside ? mouseCanvas.x : (w * 0.5 + Math.sin(sceneTime * 1.6) * w * 0.28);
            const ly = mouseCanvas.inside ? mouseCanvas.y : (h * 0.42 + Math.cos(sceneTime * 1.1) * h * 0.15);
            const spotR = 175 * scale;

            const darkGrad = ctx.createRadialGradient(lx, ly, spotR * 0.25, lx, ly, spotR * 1.6);
            darkGrad.addColorStop(0, 'rgba(6, 2, 18, 0.05)');
            darkGrad.addColorStop(0.55, `rgba(6, 2, 18, ${darkness * 0.72})`);
            darkGrad.addColorStop(1, `rgba(4, 0, 14, ${darkness})`);
            ctx.fillStyle = darkGrad;
            ctx.fillRect(0, 0, w, h);

            // Dibujar 5 fusibles espectrales brillantes
            for (let i = 0; i < activeCrisis.targets.length; i++) {
                const t = activeCrisis.targets[i];
                if (t.resolved) continue;
                const p = normToCanvas(t.nx, t.ny);
                const pulse = 1 + Math.sin(t.phase * 2) * 0.18;
                const isHov = hoveredCrisisTargetIdx === i;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.scale(scale * pulse * (isHov ? 1.2 : 1), scale * pulse * (isHov ? 1.2 : 1));

                // Aura espectral
                const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
                aura.addColorStop(0, 'rgba(0, 245, 255, 0.9)');
                aura.addColorStop(0.5, 'rgba(157, 78, 221, 0.45)');
                aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = aura;
                ctx.beginPath();
                ctx.arc(0, 0, 34, 0, Math.PI * 2);
                ctx.fill();

                // Fusible / espectro low-poly
                ctx.fillStyle = '#8ef9ff';
                ctx.strokeStyle = isHov ? '#ffe600' : '#ffffff';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, -18);
                ctx.lineTo(13, -4);
                ctx.lineTo(9, 16);
                ctx.lineTo(-9, 16);
                ctx.lineTo(-13, -4);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Rayo interior
                ctx.fillStyle = '#ffe600';
                ctx.beginPath();
                ctx.moveTo(2, -11);
                ctx.lineTo(-6, 1);
                ctx.lineTo(1, 1);
                ctx.lineTo(-2, 11);
                ctx.lineTo(6, -1);
                ctx.lineTo(-1, -1);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
        } else if (activeCrisis.id === 'zorgon_audit') {
            // Alerta verde/magenta sutil en bordes
            ctx.strokeStyle = `rgba(57, 255, 20, ${0.35 + 0.25 * Math.sin(sceneTime * 10)})`;
            ctx.lineWidth = 8;
            ctx.strokeRect(4, 4, w - 8, h - 8);

            // Drones escaner de Andromeda
            for (let i = 0; i < activeCrisis.targets.length; i++) {
                const t = activeCrisis.targets[i];
                if (t.resolved) continue;
                const p = normToCanvas(t.nx, t.ny);
                const isHov = hoveredCrisisTargetIdx === i;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.scale(scale * (isHov ? 1.18 : 1), scale * (isHov ? 1.18 : 1));

                // Cono de escaneo laser
                ctx.fillStyle = 'rgba(57, 255, 20, 0.22)';
                ctx.beginPath();
                ctx.moveTo(0, 10);
                ctx.lineTo(-34, 95);
                ctx.lineTo(34, 95);
                ctx.closePath();
                ctx.fill();

                // Cuerpo platillo low-poly
                ctx.fillStyle = '#3c096c';
                ctx.strokeStyle = isHov ? '#ffe600' : '#39ff14';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(-24, 0);
                ctx.lineTo(-12, -12);
                ctx.lineTo(12, -12);
                ctx.lineTo(24, 0);
                ctx.lineTo(12, 10);
                ctx.lineTo(-12, 10);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Ojo escaner
                ctx.fillStyle = '#ff006e';
                ctx.beginPath();
                ctx.arc(0, -1, 6, 0, Math.PI * 2);
                ctx.fill();

                // Etiqueta de documento
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 9px monospace';
                ctx.textAlign = 'center';
                ctx.fillText('DOC-67', 0, -18);
                ctx.restore();
            }
        } else if (activeCrisis.id === 'quantum_pipes') {
            // Neblina magenta/verde en la parte superior
            const fog = ctx.createLinearGradient(0, 0, 0, h * 0.45);
            fog.addColorStop(0, 'rgba(255, 0, 110, 0.24)');
            fog.addColorStop(1, 'rgba(57, 255, 20, 0)');
            ctx.fillStyle = fog;
            ctx.fillRect(0, 0, w, h * 0.45);

            // 5 Valvulas con chorros de vapor
            for (let i = 0; i < activeCrisis.targets.length; i++) {
                const t = activeCrisis.targets[i];
                if (t.resolved) continue;
                const p = normToCanvas(t.nx, t.ny);
                const isHov = hoveredCrisisTargetIdx === i;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.scale(scale * (isHov ? 1.2 : 1), scale * (isHov ? 1.2 : 1));

                // Aura de alerta
                ctx.fillStyle = 'rgba(255, 0, 110, 0.35)';
                ctx.beginPath();
                ctx.arc(0, 0, 26 + Math.sin(t.phase * 2) * 4, 0, Math.PI * 2);
                ctx.fill();

                // Rueda de valvula giratoria
                ctx.rotate(t.angle);
                ctx.strokeStyle = isHov ? '#ffe600' : '#ff006e';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(0, 0, 16, 0, Math.PI * 2);
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(-16, 0); ctx.lineTo(16, 0);
                ctx.moveTo(0, -16); ctx.lineTo(0, 16);
                ctx.stroke();

                ctx.fillStyle = '#39ff14';
                ctx.beginPath();
                ctx.arc(0, 0, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Cinematica de Hiperespacio (Prestigio ~2.4s)
    // -------------------------------------------------------------------------
    function playHyperspaceCinematic(onComplete) {
        hyperspace.active = true;
        hyperspace.t = 0;
        hyperspace.duration = 2.4;
        hyperspace.onComplete = typeof onComplete === 'function' ? onComplete : null;
        hyperspace.stars = [];

        for (let i = 0; i < 140; i++) {
            const ang = Math.random() * Math.PI * 2;
            hyperspace.stars.push({
                ang,
                dist: 0.04 + Math.random() * 0.95,
                speed: 0.7 + Math.random() * 1.4,
                color: i % 3 === 0 ? '#00f5ff' : (i % 3 === 1 ? '#ff006e' : '#ffe600')
            });
        }

        triggerShake(2.2, 5);
        safeSfx('hyperspace_warp');
    }

    function updateAndDrawHyperspace(dt) {
        if (!hyperspace.active) return false;
        hyperspace.t += dt;
        const p = Math.min(1, hyperspace.t / hyperspace.duration);
        const w = canvas.width;
        const h = canvas.height;
        const cx = w * 0.5;
        const cy = h * 0.5;
        const maxR = Math.hypot(cx, cy);

        ctx.save();
        ctx.fillStyle = '#070014';
        ctx.fillRect(0, 0, w, h);

        // Tunel de anillos poligonales PS1
        const ringCount = 9;
        for (let r = 0; r < ringCount; r++) {
            const prog = ((r / ringCount) + hyperspace.t * (0.9 + p * 1.8)) % 1;
            const rad = Math.pow(prog, 2.2) * maxR * 1.25;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(hyperspace.t * (r % 2 === 0 ? 1.2 : -1.2));
            ctx.strokeStyle = r % 2 === 0 ? '#00f5ff' : '#ff006e';
            ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.75;
            ctx.lineWidth = 2 + prog * 4;
            ctx.beginPath();
            const sides = 6;
            for (let s = 0; s <= sides; s++) {
                const a = (Math.PI * 2 * s) / sides;
                const px = Math.cos(a) * rad;
                const py = Math.sin(a) * rad;
                if (s === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
            ctx.restore();
        }

        // Estelas de estrellas warp
        const accel = 1 + p * 4.5;
        for (let i = 0; i < hyperspace.stars.length; i++) {
            const st = hyperspace.stars[i];
            st.dist += st.speed * dt * accel * 0.65;
            if (st.dist > 1.2) st.dist = 0.03 + Math.random() * 0.1;
            const r1 = st.dist * maxR;
            const r2 = Math.max(4, (st.dist - 0.08 * accel) * maxR);
            ctx.strokeStyle = st.color;
            ctx.globalAlpha = Math.min(1, st.dist * 1.5);
            ctx.lineWidth = 1.5 + st.dist * 3;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(st.ang) * r2, cy + Math.sin(st.ang) * r2);
            ctx.lineTo(cx + Math.cos(st.ang) * r1, cy + Math.sin(st.ang) * r1);
            ctx.stroke();
        }

        // Texto retro central
        ctx.globalAlpha = p < 0.8 ? 1 : (1 - (p - 0.8) / 0.2);
        ctx.fillStyle = '#ffe600';
        ctx.font = `bold ${Math.round(24 * getWorldScale())}px "Courier New", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SALTO DIMENSIONAL // HOTEL 67', cx, cy);

        // Destello blanco final
        if (p > 0.75) {
            const flash = (p - 0.75) / 0.25;
            ctx.fillStyle = `rgba(255, 255, 255, ${flash})`;
            ctx.fillRect(0, 0, w, h);
        }

        ctx.restore();

        if (hyperspace.t >= hyperspace.duration) {
            hyperspace.active = false;
            const done = hyperspace.onComplete;
            hyperspace.onComplete = null;
            if (done) done();
        }
        return true;
    }

    // -------------------------------------------------------------------------
    // Ciclo Dia / Noche / Hora Cosmica 67
    // -------------------------------------------------------------------------
    function drawDayNightAtmosphere(dayClock, isFrenzy) {
        const w = canvas.width;
        const h = canvas.height;
        const phase = dayClock.phase || 'morning';
        const scale = getWorldScale();

        ctx.save();
        if (phase === 'morning') {
            // Manana calida dorada + rayos diagonales
            ctx.fillStyle = 'rgba(255, 210, 120, 0.11)';
            ctx.fillRect(0, 0, w, h);

            const beamGrad = ctx.createLinearGradient(0, 0, w * 0.65, h * 0.85);
            beamGrad.addColorStop(0, 'rgba(255, 244, 180, 0.18)');
            beamGrad.addColorStop(1, 'rgba(255, 200, 80, 0)');
            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(w * 0.08, 0);
            ctx.lineTo(w * 0.34, 0);
            ctx.lineTo(w * 0.68, h);
            ctx.lineTo(w * 0.38, h);
            ctx.closePath();
            ctx.fill();
        } else if (phase === 'afternoon') {
            // Tarde ambar / rosa atardecer
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, 'rgba(255, 130, 80, 0.16)');
            grad.addColorStop(0.55, 'rgba(255, 0, 110, 0.12)');
            grad.addColorStop(1, 'rgba(60, 10, 90, 0.18)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
        } else if (phase === 'night') {
            // Noche Neon indigo
            ctx.fillStyle = 'rgba(12, 8, 46, 0.36)';
            ctx.fillRect(0, 0, w, h);

            // Fantasmas flotantes extra en la parte alta
            for (let i = 0; i < nightGhosts.length; i++) {
                const ng = nightGhosts[i];
                const p = normToCanvas(ng.nx, ng.ny + Math.sin(sceneTime * 2 + ng.phase) * 0.025);
                ctx.save();
                ctx.globalAlpha = 0.28 + 0.16 * Math.sin(sceneTime * 3 + ng.phase);
                ctx.translate(p.x, p.y);
                ctx.scale(scale * ng.scale * (ng.vx >= 0 ? 1 : -1), scale * ng.scale);
                ctx.fillStyle = i % 2 === 0 ? '#00f5ff' : '#c77dff';
                ctx.beginPath();
                ctx.moveTo(0, -16);
                ctx.lineTo(10, -6);
                ctx.lineTo(12, 10);
                ctx.lineTo(4, 6);
                ctx.lineTo(0, 12);
                ctx.lineTo(-4, 6);
                ctx.lineTo(-12, 10);
                ctx.lineTo(-10, -6);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
        } else if (phase === 'cosmic67') {
            // Hora Cosmica 67: aurora magenta/cian y grietas estelares
            ctx.fillStyle = 'rgba(20, 0, 48, 0.28)';
            ctx.fillRect(0, 0, w, h);

            // Aurora ondulante superior
            const auroraGrad = ctx.createLinearGradient(0, 0, w, h * 0.36);
            auroraGrad.addColorStop(0, 'rgba(255, 0, 110, 0.28)');
            auroraGrad.addColorStop(0.5, 'rgba(0, 245, 255, 0.28)');
            auroraGrad.addColorStop(1, 'rgba(157, 78, 221, 0)');
            ctx.fillStyle = auroraGrad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(w, 0);
            for (let x = w; x >= 0; x -= Math.max(40, w / 10)) {
                const waveY = h * 0.22 + Math.sin(x * 0.008 + sceneTime * 2.4) * 32 * scale;
                ctx.lineTo(x, waveY);
            }
            ctx.closePath();
            ctx.fill();

            // Grietas estelares poligonales
            ctx.strokeStyle = '#00f5ff';
            ctx.lineWidth = 2;
            const rifts = [{ nx: 0.22, ny: 0.14 }, { nx: 0.78, ny: 0.16 }];
            for (let i = 0; i < rifts.length; i++) {
                const rp = normToCanvas(rifts[i].nx, rifts[i].ny);
                ctx.globalAlpha = 0.55 + 0.35 * Math.sin(sceneTime * 5 + i * 2);
                ctx.beginPath();
                ctx.moveTo(rp.x - 28 * scale, rp.y - 10 * scale);
                ctx.lineTo(rp.x - 6 * scale, rp.y + 4 * scale);
                ctx.lineTo(rp.x + 8 * scale, rp.y - 6 * scale);
                ctx.lineTo(rp.x + 30 * scale, rp.y + 12 * scale);
                ctx.stroke();
            }
        }

        if (isFrenzy) {
            ctx.fillStyle = `rgba(255, 0, 110, ${0.12 + Math.sin(sceneTime * 14) * 0.06})`;
            ctx.fillRect(0, 0, w, h);
        }
        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Evolucion Visual Tangible del Lobby
    // -------------------------------------------------------------------------
    function drawLobbyEvolution(st, totalRooms, chapter, isFrenzy) {
        const scale = getWorldScale();

        // 1. Alfombra dorada VIP hacia el mostrador (totalRooms >= 5 o Cap >= 2)
        if (totalRooms >= 5 || chapter >= 2) {
            const tl = normToCanvas(0.43, 0.66);
            const tr = normToCanvas(0.57, 0.66);
            const br = normToCanvas(0.67, 1.0);
            const bl = normToCanvas(0.33, 1.0);

            ctx.save();
            ctx.globalAlpha = 0.68;
            const carpGrad = ctx.createLinearGradient(0, tl.y, 0, bl.y);
            carpGrad.addColorStop(0, '#7209b7');
            carpGrad.addColorStop(1, '#c9184a');
            ctx.fillStyle = carpGrad;
            ctx.beginPath();
            ctx.moveTo(tl.x, tl.y);
            ctx.lineTo(tr.x, tr.y);
            ctx.lineTo(br.x, br.y);
            ctx.lineTo(bl.x, bl.y);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = '#ffe600';
            ctx.lineWidth = Math.max(2, 3 * scale);
            ctx.stroke();

            // Emblema 67 sobre la alfombra
            const mid = normToCanvas(0.50, 0.84);
            ctx.fillStyle = '#ffe600';
            ctx.font = `bold ${Math.round(16 * scale)}px monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('67 VIP', mid.x, mid.y);
            ctx.restore();
        }

        // 2. Ascensor iluminado (hotspot 'expeditions')
        {
            const tl = normToCanvas(0.68, 0.29);
            const br = normToCanvas(0.79, 0.51);
            const ew = br.x - tl.x;
            const eh = br.y - tl.y;
            const hasExp = !!(st && st.expeditions && st.expeditions.active);
            const activeFloor = hasExp ? st.expeditions.active.floorId : (
                st && st.expeditions && st.expeditions.unlockedFloors
                    ? st.expeditions.unlockedFloors[st.expeditions.unlockedFloors.length - 1]
                    : 7
            );

            ctx.save();
            ctx.strokeStyle = hasExp ? '#39ff14' : '#ffe600';
            ctx.lineWidth = Math.max(1.5, 2.2 * scale);
            ctx.globalAlpha = hasExp ? (0.65 + 0.3 * Math.sin(sceneTime * 7)) : 0.45;
            ctx.strokeRect(tl.x, tl.y, ew, eh);

            // Indicador luminoso superior de piso
            const indX = tl.x + ew * 0.5;
            const indY = tl.y - 10 * scale;
            ctx.fillStyle = 'rgba(10, 0, 26, 0.9)';
            ctx.fillRect(indX - 24 * scale, indY - 9 * scale, 48 * scale, 18 * scale);
            ctx.strokeStyle = hasExp ? '#39ff14' : '#00f5ff';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(indX - 24 * scale, indY - 9 * scale, 48 * scale, 18 * scale);

            ctx.globalAlpha = 1;
            ctx.fillStyle = hasExp ? '#39ff14' : '#ffe600';
            ctx.font = `bold ${Math.round(10 * scale)}px monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`P-${activeFloor}`, indX, indY + 0.5);
            ctx.restore();
        }

        // 3. Carteles holograficos (totalRooms >= 12 o Cap >= 2)
        if (totalRooms >= 12 || chapter >= 2) {
            const holos = [
                { nx: 0.27, ny: 0.24, text: 'SUITES 67', color: '#00f5ff' },
                { nx: 0.90, ny: 0.39, text: 'ARCADE VIP', color: '#ff006e' }
            ];
            for (let i = 0; i < holos.length; i++) {
                const h = holos[i];
                const p = normToCanvas(h.nx, h.ny + Math.sin(sceneTime * 2.5 + i) * 0.008);
                ctx.save();
                ctx.globalAlpha = 0.65 + 0.2 * Math.sin(sceneTime * 6 + i);
                ctx.fillStyle = 'rgba(12, 4, 34, 0.72)';
                ctx.strokeStyle = h.color;
                ctx.lineWidth = 1.6;
                const bw = 78 * scale;
                const bh = 20 * scale;
                ctx.fillRect(p.x - bw * 0.5, p.y - bh * 0.5, bw, bh);
                ctx.strokeRect(p.x - bw * 0.5, p.y - bh * 0.5, bw, bh);
                ctx.fillStyle = h.color;
                ctx.font = `bold ${Math.round(10 * scale)}px monospace`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(h.text, p.x, p.y);
                ctx.restore();
            }
        }

        // 4. Trofeos en paredes (totalRooms >= 25 o Cap >= 3)
        if (totalRooms >= 25 || chapter >= 3) {
            const plaques = [{ nx: 0.41, ny: 0.31 }, { nx: 0.59, ny: 0.31 }];
            for (let i = 0; i < plaques.length; i++) {
                const p = normToCanvas(plaques[i].nx, plaques[i].ny);
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.scale(scale, scale);
                ctx.fillStyle = '#240046';
                ctx.strokeStyle = '#ffe600';
                ctx.lineWidth = 1.8;
                ctx.fillRect(-10, -13, 20, 26);
                ctx.strokeRect(-10, -13, 20, 26);
                // Copa dorada vectorial
                ctx.fillStyle = '#ffe600';
                ctx.beginPath();
                ctx.moveTo(-6, -7); ctx.lineTo(6, -7); ctx.lineTo(3, 2); ctx.lineTo(-3, 2);
                ctx.closePath();
                ctx.fill();
                ctx.fillRect(-1.5, 2, 3, 5);
                ctx.fillRect(-5, 7, 10, 2.5);
                ctx.restore();
            }
        }

        // 5. VIPs relajados en el sofa izquierdo (totalRooms >= 18 o Cap >= 3)
        if (totalRooms >= 18 || chapter >= 3) {
            const p = normToCanvas(0.095, 0.62);
            ctx.save();
            drawLowPolyGuest({ id: 'bride' }, p.x, p.y + Math.sin(sceneTime * 2.2) * 2 * scale, 1, 0.85 * scale);
            ctx.restore();
        }
    }

    // -------------------------------------------------------------------------
    // Progresion Visual y Elementos Ambientales Base
    // -------------------------------------------------------------------------
    function drawChandeliers(totalRooms, isFrenzy, phase) {
        const scale = getWorldScale();
        const levelFactor = Math.min(1, 0.22 + Math.log10(totalRooms + 1) * 0.42);
        const nightBoost = (phase === 'night' || phase === 'cosmic67') ? 1.25 : 1.0;
        const radiusBase = (58 + levelFactor * 74) * scale * nightBoost;

        for (let i = 0; i < CHANDELIERS.length; i++) {
            const ch = CHANDELIERS[i];
            const pos = normToCanvas(ch.nx, ch.ny);
            const flicker = 0.88 + Math.sin(sceneTime * 4.2 + ch.phase) * 0.12;
            const rad = radiusBase * flicker * (isFrenzy ? 1.25 : 1);

            ctx.save();
            const grad = ctx.createRadialGradient(pos.x, pos.y, 4 * scale, pos.x, pos.y, rad);
            if (isFrenzy || phase === 'cosmic67') {
                const hueColor = i % 2 === 0 ? 'rgba(255, 0, 110, 0.45)' : 'rgba(0, 245, 255, 0.45)';
                grad.addColorStop(0, 'rgba(255, 248, 180, 0.85)');
                grad.addColorStop(0.35, hueColor);
                grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            } else {
                grad.addColorStop(0, `rgba(255, 244, 175, ${0.42 + levelFactor * 0.45})`);
                grad.addColorStop(0.4, `rgba(255, 196, 60, ${0.16 + levelFactor * 0.28})`);
                grad.addColorStop(1, 'rgba(255, 160, 0, 0)');
            }
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, rad, 0, Math.PI * 2);
            ctx.fill();

            if (totalRooms >= 5 || isFrenzy) {
                const rayLen = (14 + levelFactor * 18) * scale * flicker;
                ctx.strokeStyle = isFrenzy ? '#00f5ff' : 'rgba(255, 246, 175, 0.72)';
                ctx.lineWidth = Math.max(1.2, 1.8 * scale);
                ctx.beginPath();
                ctx.moveTo(pos.x - rayLen, pos.y);
                ctx.lineTo(pos.x + rayLen, pos.y);
                ctx.moveTo(pos.x, pos.y - rayLen * 0.75);
                ctx.lineTo(pos.x, pos.y + rayLen * 0.75);
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    function drawArcadeGlows(isFrenzy, phase) {
        const scale = getWorldScale();
        const boost = (phase === 'night' || phase === 'cosmic67') ? 1.4 : 1.0;
        for (let i = 0; i < ARCADE_SCREENS.length; i++) {
            const scr = ARCADE_SCREENS[i];
            const pos = normToCanvas(scr.nx, scr.ny);
            const sw = scr.nw * imgRect.w;
            const sh = scr.nh * imgRect.h;
            const blink = 0.45 + 0.55 * Math.abs(Math.sin(sceneTime * (isFrenzy ? 9 : 3.2) + scr.phase));

            ctx.save();
            const grad = ctx.createRadialGradient(pos.x, pos.y, 2, pos.x, pos.y, Math.max(sw, sh) * 1.45);
            grad.addColorStop(0, scr.color);
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.globalAlpha = Math.min(0.85, (isFrenzy ? 0.52 : 0.26) * blink * boost);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, Math.max(sw, sh) * 1.45, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = (isFrenzy ? 0.75 : 0.45) * blink;
            ctx.fillStyle = scr.color;
            const scanY = pos.y - sh * 0.45 + ((sceneTime * 28 + i * 11) % Math.max(8, sh * 0.9));
            ctx.fillRect(pos.x - sw * 0.45, scanY, sw * 0.9, Math.max(1.5, 2.2 * scale));
            ctx.restore();
        }
    }

    function drawDimensionalPortal(isFrenzy) {
        const pos = normToCanvas(0.50, 0.345);
        const scale = getWorldScale();
        const rx = 44 * scale;
        const ry = 62 * scale;
        const speed = isFrenzy ? 3.8 : 1.6;

        ctx.save();
        ctx.translate(pos.x, pos.y);

        const outerGrad = ctx.createRadialGradient(0, 0, 6 * scale, 0, 0, ry * 1.45);
        outerGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        outerGrad.addColorStop(0.28, 'rgba(0, 245, 255, 0.58)');
        outerGrad.addColorStop(0.62, 'rgba(181, 23, 158, 0.45)');
        outerGrad.addColorStop(1, 'rgba(18, 0, 42, 0)');
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 1.45, ry * 1.35, 0, 0, Math.PI * 2);
        ctx.fill();

        const ringColors = ['#ff006e', '#00f5ff', '#ffe600'];
        for (let r = 0; r < 3; r++) {
            ctx.save();
            const dir = r % 2 === 0 ? 1 : -1;
            ctx.rotate(sceneTime * speed * dir * (0.8 + r * 0.35));
            const rScale = 1 - r * 0.24;
            const sides = 7 - r;
            ctx.strokeStyle = ringColors[r];
            ctx.lineWidth = Math.max(1.5, (2.6 - r * 0.4) * scale);
            ctx.beginPath();
            for (let s = 0; s <= sides; s++) {
                const a = (Math.PI * 2 * s) / sides;
                const px = Math.cos(a) * rx * rScale;
                const py = Math.sin(a) * ry * rScale * 0.78;
                if (s === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
            ctx.restore();
        }

        for (let k = 0; k < 6; k++) {
            const ang = sceneTime * speed * 1.4 + (Math.PI * 2 * k) / 6;
            const ox = Math.cos(ang) * rx * 0.95;
            const oy = Math.sin(ang) * ry * 0.85;
            ctx.fillStyle = k % 2 === 0 ? '#00f5ff' : '#ffe600';
            ctx.fillRect(ox - 2.5 * scale, oy - 2.5 * scale, 5 * scale, 5 * scale);
        }

        ctx.restore();
    }

    function updateAndDrawDust(dt, totalRooms, isFrenzy) {
        const boost = isFrenzy ? 2.4 : 1;
        const baseAlpha = Math.min(0.8, 0.25 + Math.log10(totalRooms + 1) * 0.16);

        ctx.save();
        for (let i = 0; i < dustMotes.length; i++) {
            const m = dustMotes[i];
            m.nx += m.vx * dt * boost;
            m.ny += m.vy * dt * boost;
            m.phase += dt * 3.2;

            if (m.ny < -0.02) { m.ny = 1.02; m.nx = Math.random(); }
            if (m.nx < -0.02) m.nx = 1.02;
            if (m.nx > 1.02) m.nx = -0.02;

            const p = normToCanvas(m.nx, m.ny);
            const tw = 0.4 + 0.6 * Math.abs(Math.sin(m.phase));
            ctx.globalAlpha = baseAlpha * tw;
            ctx.fillStyle = m.color;
            const sz = m.size * getWorldScale();
            ctx.fillRect(Math.round(p.x), Math.round(p.y), sz, sz);
        }

        // Actualizar fantasmas nocturnos
        for (let i = 0; i < nightGhosts.length; i++) {
            const ng = nightGhosts[i];
            ng.nx += ng.vx * dt;
            if (ng.nx < -0.05) ng.nx = 1.05;
            if (ng.nx > 1.05) ng.nx = -0.05;
        }
        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Campana Diegetica Low-Poly sobre el Mostrador
    // -------------------------------------------------------------------------
    function updateBellSpring(dt) {
        const stiffness = 170;
        const damping = 13;
        const force = -stiffness * bellSquash - damping * bellSquashVel;
        bellSquashVel += force * dt;
        bellSquash += bellSquashVel * dt;
        if (Math.abs(bellSquash) < 0.001 && Math.abs(bellSquashVel) < 0.001) {
            bellSquash = 0;
            bellSquashVel = 0;
        }
        if (bellFlash > 0) {
            bellFlash = Math.max(0, bellFlash - dt * 3.8);
        }
    }

    function drawDiegeticBell(isFrenzy) {
        const pos = normToCanvas(BELL_NORM.nx, BELL_NORM.ny);
        const scale = getWorldScale();
        const isBellHover = hoveredHotspot && hoveredHotspot.action === 'bell';
        const pulse = 0.5 + 0.5 * Math.sin(sceneTime * (isFrenzy ? 11 : 4.2));

        const sx = Math.max(0.55, Math.min(1.8, 1 + bellSquash * 0.42));
        const sy = Math.max(0.62, Math.min(1.6, 1 - bellSquash * 0.36));

        ctx.save();
        ctx.translate(Math.round(pos.x), Math.round(pos.y));

        const auraR = (38 + pulse * 14 + (isBellHover ? 12 : 0)) * scale;
        const auraGrad = ctx.createRadialGradient(0, -4 * scale, 4 * scale, 0, -4 * scale, auraR);
        auraGrad.addColorStop(0, isFrenzy ? 'rgba(255, 0, 110, 0.72)' : 'rgba(255, 230, 0, 0.62)');
        auraGrad.addColorStop(0.55, isBellHover ? 'rgba(0, 245, 255, 0.36)' : 'rgba(255, 0, 110, 0.22)');
        auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, -4 * scale, auraR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(8, 0, 20, 0.58)';
        ctx.beginPath();
        ctx.ellipse(0, 9 * scale, 26 * scale * sx, 7.5 * scale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(0, 7 * scale);
        ctx.scale(sx * scale, sy * scale);
        ctx.translate(0, -7 * scale);

        ctx.fillStyle = '#3d1f00';
        ctx.beginPath();
        ctx.moveTo(-24, 6); ctx.lineTo(-20, 11); ctx.lineTo(20, 11); ctx.lineTo(24, 6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#b87400';
        ctx.beginPath();
        ctx.moveTo(-22, 2); ctx.lineTo(22, 2); ctx.lineTo(24, 6); ctx.lineTo(-24, 6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = bellFlash > 0.1 ? '#fff7b2' : '#ffcf24';
        ctx.beginPath();
        ctx.moveTo(-20, 2); ctx.lineTo(-17, -10); ctx.lineTo(-8, -19);
        ctx.lineTo(8, -19); ctx.lineTo(17, -10); ctx.lineTo(20, 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 0, 110, 0.52)';
        ctx.beginPath();
        ctx.moveTo(-20, 2); ctx.lineTo(-17, -10); ctx.lineTo(-8, -19); ctx.lineTo(-5, -10); ctx.lineTo(-9, 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(0, 245, 255, 0.52)';
        ctx.beginPath();
        ctx.moveTo(20, 2); ctx.lineTo(17, -10); ctx.lineTo(8, -19); ctx.lineTo(6, -10); ctx.lineTo(10, 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff5a5';
        ctx.beginPath();
        ctx.moveTo(-5, -18); ctx.lineTo(4, -18); ctx.lineTo(6, -8); ctx.lineTo(-3, -8);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = isBellHover ? '#00f5ff' : '#fff0a6';
        ctx.lineWidth = isBellHover ? 2 : 1.3;
        ctx.beginPath();
        ctx.moveTo(-20, 2); ctx.lineTo(-17, -10); ctx.lineTo(-8, -19);
        ctx.lineTo(8, -19); ctx.lineTo(17, -10); ctx.lineTo(20, 2);
        ctx.closePath();
        ctx.stroke();

        const btnOffset = Math.max(0, bellSquash * 6);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(-3, -24 + btnOffset, 6, 5);
        ctx.fillStyle = '#ff006e';
        ctx.beginPath();
        ctx.moveTo(-7, -24 + btnOffset); ctx.lineTo(7, -24 + btnOffset);
        ctx.lineTo(5, -28 + btnOffset); ctx.lineTo(-5, -28 + btnOffset);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Huespedes Poligonales Vivos
    // -------------------------------------------------------------------------
    function isGuestUnlocked(g, st) {
        if (!g.unlockReq) return true;
        if (!st) return false;
        const hasBuilding = g.buildingId && getRoomCountSafe(st, g.buildingId) > 0;
        return (st.lifetimeEarnings || 0) >= g.unlockReq || hasBuilding;
    }

    function pickNextGuestGoal(g) {
        const roll = Math.random();
        if (roll < 0.35) {
            const door = DOORS_NORM[Math.floor(Math.random() * DOORS_NORM.length)];
            g.state = 'to_door';
            g.targetNx = door.nx;
            g.targetNy = door.ny + 0.08;
        } else {
            g.state = 'roam';
            g.targetNx = 0.14 + Math.random() * 0.72;
            g.targetNy = 0.74 + Math.random() * 0.16;
        }
    }

    function updateGuests(dt, st, isFrenzy) {
        const speedMul = isFrenzy ? 2.0 : 1.0;

        for (let i = 0; i < guests.length; i++) {
            const g = guests[i];
            if (!isGuestUnlocked(g, st)) continue;

            if (g.bubbleTtl > 0) {
                g.bubbleTtl -= dt;
            } else if (g.state !== 'inside_room' && Math.random() < dt * 0.09) {
                g.bubble = BUBBLES[Math.floor(Math.random() * BUBBLES.length)];
                g.bubbleTtl = 2.0;
            }

            if (g.state === 'inside_room') {
                g.alpha = Math.max(0, g.alpha - dt * 2.6);
                g.stateTimer -= dt;
                if (g.stateTimer <= 0) {
                    const exitDoor = DOORS_NORM[Math.floor(Math.random() * DOORS_NORM.length)];
                    g.nx = exitDoor.nx;
                    g.ny = exitDoor.ny + 0.08;
                    g.alpha = 0.05;
                    pickNextGuestGoal(g);
                }
                continue;
            }

            if (g.alpha < 1) {
                g.alpha = Math.min(1, g.alpha + dt * 2.5);
            }

            const dx = g.targetNx - g.nx;
            const dy = g.targetNy - g.ny;
            const dist = Math.hypot(dx, dy);

            if (dist < 0.014) {
                if (g.state === 'to_door') {
                    g.state = 'inside_room';
                    g.stateTimer = 1.8 + Math.random() * 2.2;
                } else {
                    pickNextGuestGoal(g);
                }
            } else {
                const step = g.speed * dt * speedMul;
                g.nx += (dx / dist) * Math.min(step, dist);
                g.ny += (dy / dist) * Math.min(step, dist);
                if (Math.abs(dx) > 0.002) {
                    g.dir = dx >= 0 ? 1 : -1;
                }
                g.bob += dt * (isFrenzy ? 10 : 5.2);
            }
        }
    }

    function drawLowPolyGuest(g, x, y, dir, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(dir * scale, scale);

        if (g.id === 'ghost') {
            ctx.fillStyle = '#8ef9ff';
            ctx.beginPath();
            ctx.moveTo(0, -24); ctx.lineTo(14, -12); ctx.lineTo(16, 12);
            ctx.lineTo(8, 7); ctx.lineTo(0, 14); ctx.lineTo(-8, 7);
            ctx.lineTo(-16, 12); ctx.lineTo(-14, -12);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.fillStyle = '#240046';
            ctx.fillRect(-10, -28, 20, 4);
            ctx.fillRect(-7, -39, 14, 11);
            ctx.fillStyle = '#ff006e';
            ctx.fillRect(-7, -31, 14, 2);

            ctx.fillStyle = '#090114';
            ctx.fillRect(-6, -12, 4, 5);
            ctx.fillRect(3, -12, 4, 5);
        } else if (g.id === 'bride') {
            // Novia espectral estilizada
            ctx.fillStyle = '#e0f7ff';
            ctx.beginPath();
            ctx.moveTo(0, -24); ctx.lineTo(13, -8); ctx.lineTo(18, 14);
            ctx.lineTo(-18, 14); ctx.lineTo(-13, -8);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#00f5ff';
            ctx.lineWidth = 1.4;
            ctx.stroke();
            // Tiara
            ctx.fillStyle = '#ffe600';
            ctx.beginPath();
            ctx.moveTo(-8, -24); ctx.lineTo(-4, -30); ctx.lineTo(0, -25);
            ctx.lineTo(4, -30); ctx.lineTo(8, -24);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ff006e';
            ctx.fillRect(-5, -13, 3.5, 4);
            ctx.fillRect(2, -13, 3.5, 4);
        } else if (g.id === 'raccoon') {
            ctx.fillStyle = '#7c8496';
            ctx.beginPath();
            ctx.moveTo(-12, 4); ctx.lineTo(-26, -4); ctx.lineTo(-22, 10);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#8d99ae';
            ctx.beginPath();
            ctx.moveTo(0, -20); ctx.lineTo(14, -6); ctx.lineTo(12, 13);
            ctx.lineTo(-12, 13); ctx.lineTo(-14, -6);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#5c6475';
            ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(-14, -27); ctx.lineTo(-4, -20); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(12, -16); ctx.lineTo(14, -27); ctx.lineTo(4, -20); ctx.closePath(); ctx.fill();

            ctx.fillStyle = '#1d1e2c';
            ctx.fillRect(-11, -13, 22, 7);
            ctx.fillStyle = '#ffe600';
            ctx.fillRect(-7, -11, 4, 3);
            ctx.fillRect(3, -11, 4, 3);

            ctx.fillStyle = '#ff006e';
            ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(-7, -3); ctx.lineTo(-7, 5); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(7, -3); ctx.lineTo(7, 5); ctx.closePath(); ctx.fill();
        } else if (g.id === 'alien') {
            ctx.strokeStyle = '#39ff14';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, -33); ctx.stroke();
            ctx.fillStyle = '#ff006e';
            ctx.beginPath(); ctx.arc(0, -34, 3.5, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = '#7209b7';
            ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.lineTo(13, 14); ctx.lineTo(-13, 14); ctx.closePath(); ctx.fill();

            ctx.fillStyle = '#39ff14';
            ctx.beginPath();
            ctx.moveTo(0, -24); ctx.lineTo(13, -14); ctx.lineTo(9, -2); ctx.lineTo(-9, -2); ctx.lineTo(-13, -14);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#090114';
            ctx.fillRect(-8, -15, 6, 4);
            ctx.fillRect(2, -15, 6, 4);
        } else if (g.id === 'grandpa') {
            ctx.fillStyle = '#00f5ff';
            ctx.beginPath();
            ctx.moveTo(0, -24); ctx.lineTo(13, -10); ctx.lineTo(11, 13); ctx.lineTo(-11, 13); ctx.lineTo(-13, -10);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = '#ffe600';
            ctx.fillRect(-8, -14, 6, 4);
            ctx.fillRect(2, -14, 6, 4);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-7, -7, 14, 3);
        } else {
            // cat
            ctx.fillStyle = '#ff006e';
            ctx.beginPath();
            ctx.moveTo(-12, -10); ctx.lineTo(-13, -24); ctx.lineTo(-4, -14);
            ctx.lineTo(4, -14); ctx.lineTo(13, -24); ctx.lineTo(12, -10);
            ctx.lineTo(14, 12); ctx.lineTo(-14, 12);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#00f5ff';
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.fillStyle = '#ffe600';
            ctx.fillRect(-7, -8, 4, 4);
            ctx.fillRect(3, -8, 4, 4);
        }

        ctx.restore();
    }

    function drawGuests(st) {
        const visible = guests
            .filter((g) => isGuestUnlocked(g, st) && g.alpha > 0.02)
            .sort((a, b) => a.ny - b.ny);

        const worldScale = getWorldScale();

        for (let i = 0; i < visible.length; i++) {
            const g = visible[i];
            const pos = normToCanvas(g.nx, g.ny);
            const depthScale = (0.72 + (g.ny - 0.55) * 1.05) * worldScale * 1.15;
            const drawX = Math.round(pos.x / 2) * 2;
            const drawY = Math.round((pos.y + Math.sin(g.bob) * 5 * worldScale) / 2) * 2;

            ctx.save();
            ctx.globalAlpha = g.alpha;

            ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
            ctx.beginPath();
            ctx.ellipse(drawX, pos.y + 15 * depthScale, 15 * depthScale, 5.5 * depthScale, 0, 0, Math.PI * 2);
            ctx.fill();

            drawLowPolyGuest(g, drawX, drawY, g.dir, depthScale);

            if (g.bubbleTtl > 0) {
                ctx.fillStyle = 'rgba(14, 0, 34, 0.90)';
                ctx.strokeStyle = '#00f5ff';
                ctx.lineWidth = 1.5;
                const bx = drawX;
                const by = drawY - 36 * depthScale;
                const bw = 38;
                const bh = 20;
                ctx.fillRect(bx - bw * 0.5, by - bh * 0.5, bw, bh);
                ctx.strokeRect(bx - bw * 0.5, by - bh * 0.5, bw, bh);

                ctx.fillStyle = '#ffe600';
                ctx.font = 'bold 11px monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(g.bubble, bx, by);
            }

            ctx.restore();
        }
    }

    // -------------------------------------------------------------------------
    // Orbe VIP Dorado
    // -------------------------------------------------------------------------
    function drawBonusCrystal(orb) {
        const scale = getWorldScale();
        const pulse = (1 + Math.sin(orb.phase) * 0.14) * scale * (hoveredBonus ? 1.16 : 1);
        ctx.save();
        ctx.translate(orb.x, orb.y);
        ctx.scale(pulse, pulse);

        ctx.fillStyle = 'rgba(255, 230, 0, 0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = hoveredBonus ? '#00f5ff' : '#ffe600';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.rotate(Math.sin(orb.phase * 0.5) * 0.25);
        ctx.fillStyle = '#ffe600';
        ctx.beginPath();
        ctx.moveTo(0, -18); ctx.lineTo(13, 0); ctx.lineTo(0, 18); ctx.lineTo(-13, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff9c4';
        ctx.beginPath();
        ctx.moveTo(0, -18); ctx.lineTo(13, 0); ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Frenesi x67: Bola Disco, Haces de Luz y Speed Lines Arcade
    // -------------------------------------------------------------------------
    function drawFrenzyDiscoBall(dt, isFrenzy) {
        const targetDrop = isFrenzy ? 1 : 0;
        discoDrop += (targetDrop - discoDrop) * Math.min(1, dt * 4.2);
        if (discoDrop < 0.01) return;

        const scale = getWorldScale();
        const ny = -0.09 + (0.16 - (-0.09)) * discoDrop;
        const pos = normToCanvas(0.50, ny);
        const radius = 34 * scale;

        ctx.save();

        const beamColors = [
            'rgba(255, 0, 110, 0.22)',
            'rgba(0, 245, 255, 0.22)',
            'rgba(255, 230, 0, 0.20)',
            'rgba(57, 255, 20, 0.18)'
        ];
        const beamLen = Math.max(canvas.width, canvas.height) * 1.15;
        for (let b = 0; b < 8; b++) {
            const ang = sceneTime * 1.65 + (Math.PI * 2 * b) / 8;
            ctx.save();
            ctx.translate(pos.x, pos.y);
            ctx.rotate(ang);
            ctx.fillStyle = beamColors[b % beamColors.length];
            ctx.globalAlpha = discoDrop;
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.lineTo(beamLen, -42 * scale); ctx.lineTo(beamLen, 42 * scale);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        ctx.strokeStyle = '#d8e2ff';
        ctx.lineWidth = Math.max(2, 3 * scale);
        ctx.beginPath();
        ctx.moveTo(pos.x, 0);
        ctx.lineTo(pos.x, pos.y - radius);
        ctx.stroke();

        ctx.translate(pos.x, pos.y);
        ctx.fillStyle = '#2b1055';
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.clip();

        const rows = 5;
        const cols = 7;
        const shift = (sceneTime * 3.5) % 1;
        const tileColors = ['#ffffff', '#00f5ff', '#ff006e', '#ffe600', '#c77dff'];

        for (let r = 0; r < rows; r++) {
            const y0 = -radius + (r / rows) * radius * 2;
            const h = (radius * 2) / rows;
            for (let c = -1; c <= cols; c++) {
                const x0 = -radius + ((c + shift) / cols) * radius * 2;
                const w = (radius * 2) / cols;
                const idx = Math.abs(r * 3 + c + Math.floor(sceneTime * 6)) % tileColors.length;
                ctx.fillStyle = tileColors[idx];
                ctx.globalAlpha = 0.55 + 0.45 * Math.sin(sceneTime * 10 + r + c);
                ctx.fillRect(x0 + 1, y0 + 1, w - 2, h - 2);
            }
        }
        ctx.restore();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }

    function drawArcadeSpeedLines() {
        const w = canvas.width;
        const h = canvas.height;
        const cx = w * 0.5;
        const cy = h * 0.5;
        const maxDist = Math.hypot(cx, cy);

        ctx.save();
        const lineCount = 26;
        for (let i = 0; i < lineCount; i++) {
            const ang = (Math.PI * 2 * i) / lineCount + Math.sin(sceneTime * 12 + i) * 0.03;
            const innerR = maxDist * (0.64 + 0.12 * Math.sin(sceneTime * 18 + i * 2.1));
            const outerR = maxDist * 1.05;

            ctx.strokeStyle = i % 3 === 0 ? '#ffe600' : (i % 3 === 1 ? '#00f5ff' : '#ff006e');
            ctx.globalAlpha = 0.36 + 0.24 * Math.abs(Math.sin(sceneTime * 16 + i));
            ctx.lineWidth = (i % 2 === 0 ? 3 : 1.8);
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
            ctx.lineTo(cx + Math.cos(ang) * outerR, cy + Math.sin(ang) * outerR);
            ctx.stroke();
        }
        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Hotspots: Contorno Neon & Tooltip Retro PS1 (Sin Emojis)
    // -------------------------------------------------------------------------
    function drawHoveredHotspot(dt) {
        if (!hoveredHotspot) return;
        hoverAnim = Math.min(1, hoverAnim + dt * 7);

        const rect = hoveredHotspot.rects[hoveredRectIndex] || hoveredHotspot.rects[0];
        const tl = normToCanvas(rect.x1, rect.y1);
        const br = normToCanvas(rect.x2, rect.y2);
        const rw = br.x - tl.x;
        const rh = br.y - tl.y;
        const color = hoveredHotspot.color;
        const pulse = 0.72 + 0.28 * Math.sin(sceneTime * 7);

        ctx.save();

        ctx.globalAlpha = 0.11 * hoverAnim * pulse;
        ctx.fillStyle = color;
        ctx.fillRect(tl.x, tl.y, rw, rh);

        ctx.globalAlpha = 0.85 * hoverAnim;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.strokeRect(tl.x, tl.y, rw, rh);

        const corner = Math.max(10, Math.min(20, Math.min(rw, rh) * 0.22));
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(tl.x, tl.y + corner); ctx.lineTo(tl.x, tl.y); ctx.lineTo(tl.x + corner, tl.y);
        ctx.moveTo(br.x - corner, tl.y); ctx.lineTo(br.x, tl.y); ctx.lineTo(br.x, tl.y + corner);
        ctx.moveTo(br.x, br.y - corner); ctx.lineTo(br.x, br.y); ctx.lineTo(br.x - corner, br.y);
        ctx.moveTo(tl.x + corner, br.y); ctx.lineTo(tl.x, br.y); ctx.lineTo(tl.x, br.y - corner);
        ctx.stroke();

        ctx.shadowBlur = 0;
        const fontSize = Math.max(11, Math.round(12.5 * getWorldScale()));
        ctx.font = `bold ${fontSize}px "Courier New", monospace`;
        const text = `[${hoveredHotspot.tag}] ${hoveredHotspot.label}`;
        const textW = ctx.measureText(text).width;
        const padX = 14;
        const boxW = textW + padX * 2;
        const boxH = fontSize + 16;

        let tipX = tl.x + rw * 0.5 - boxW * 0.5;
        let tipY = tl.y - boxH - 12 - (1 - hoverAnim) * 6;
        tipX = Math.max(12, Math.min(canvas.width - boxW - 12, tipX));
        if (tipY < 14) tipY = br.y + 12;

        ctx.globalAlpha = 0.92 * hoverAnim;
        ctx.fillStyle = '#050010';
        ctx.fillRect(Math.round(tipX + 4), Math.round(tipY + 4), Math.round(boxW), Math.round(boxH));

        ctx.fillStyle = 'rgba(13, 3, 32, 0.94)';
        ctx.fillRect(Math.round(tipX), Math.round(tipY), Math.round(boxW), Math.round(boxH));

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(tipX), Math.round(tipY), Math.round(boxW), Math.round(boxH));

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, Math.round(tipX + boxW * 0.5), Math.round(tipY + boxH * 0.5 + 1));

        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Particulas Voladoras por Recurso, Rayos Auto y Texto Flotante
    // -------------------------------------------------------------------------
    function updateAndDrawFlyingCoins(dt) {
        if (flyingCoins.length === 0) return;

        ctx.save();
        for (let i = flyingCoins.length - 1; i >= 0; i--) {
            const c = flyingCoins[i];
            c.t += dt / c.duration;
            c.spin += c.spinSpeed * dt;

            if (c.t >= 1) {
                spawnBurst(c.tx, c.ty, c.mainColor, 4);
                flyingCoins.splice(i, 1);
                continue;
            }

            const u = 1 - c.t;
            const x = u * u * c.sx + 2 * u * c.t * c.cx + c.t * c.t * c.tx;
            const y = u * u * c.sy + 2 * u * c.t * c.cy + c.t * c.t * c.ty;

            ctx.fillStyle = c.mainColor;
            ctx.globalAlpha = 0.25;
            ctx.beginPath();
            ctx.arc(x, y, c.size * 1.7, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;

            ctx.fillStyle = c.mainColor;
            ctx.strokeStyle = c.rimColor;
            ctx.lineWidth = 1.4;

            if (c.shape === 'diamond') {
                ctx.beginPath();
                ctx.moveTo(x, y - c.size);
                ctx.lineTo(x + c.size * 0.85, y);
                ctx.lineTo(x, y + c.size);
                ctx.lineTo(x - c.size * 0.85, y);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else if (c.shape === 'star' || c.shape === 'hex') {
                ctx.beginPath();
                const sides = c.shape === 'star' ? 4 : 6;
                for (let s = 0; s < sides; s++) {
                    const a = c.spin * 0.4 + (Math.PI * 2 * s) / sides;
                    const px = x + Math.cos(a) * c.size;
                    const py = y + Math.sin(a) * c.size;
                    if (s === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else {
                const rx = Math.max(2, Math.abs(Math.cos(c.spin)) * c.size);
                const ry = c.size;
                ctx.beginPath();
                ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = c.glowColor;
                ctx.fillRect(x - rx * 0.35, y - ry * 0.45, Math.max(1.2, rx * 0.5), ry * 0.7);
            }
        }
        ctx.restore();
    }

    function updateAndDrawAutoBeams(dt) {
        if (autoBeams.length === 0) return;
        ctx.save();
        for (let i = autoBeams.length - 1; i >= 0; i--) {
            const b = autoBeams[i];
            b.life -= dt;
            if (b.life <= 0) {
                autoBeams.splice(i, 1);
                continue;
            }
            ctx.globalAlpha = b.life / b.maxLife;
            ctx.strokeStyle = '#00f5ff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(b.x1, b.y1);
            ctx.lineTo(b.x2, b.y2);
            ctx.stroke();
        }
        ctx.restore();
    }

    function updateAndDrawFloatTexts(dt) {
        if (floatTexts.length === 0) return;
        const fontSize = Math.max(12, Math.round(14 * getWorldScale()));
        ctx.save();
        ctx.font = `bold ${fontSize}px "Courier New", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let i = floatTexts.length - 1; i >= 0; i--) {
            const ft = floatTexts[i];
            ft.y += ft.vy * dt;
            ft.life -= dt;
            if (ft.life <= 0) {
                floatTexts.splice(i, 1);
                continue;
            }
            const alpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#090114';
            ctx.fillText(ft.text, Math.round(ft.x) + 2, Math.round(ft.y) + 2);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
        }
        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Bucle de Render Principal
    // -------------------------------------------------------------------------
    function render(dt, viewState) {
        if (!ctx || !canvas) return;
        const rawDt = Math.min(0.1, Math.max(0.001, dt || 0.016));
        const w = canvas.width;
        const h = canvas.height;

        // Cinematica de Hiperespacio toma control completo del canvas
        if (hyperspace.active) {
            updateAndDrawHyperspace(rawDt);
            return;
        }

        // Hit-Stop breve para impacto arcade
        let safeDt = rawDt;
        if (hitStopTimer > 0) {
            hitStopTimer = Math.max(0, hitStopTimer - rawDt);
            hitStopFlash = Math.max(0, hitStopFlash - rawDt * 18);
            safeDt = rawDt * 0.08;
        } else {
            hitStopFlash = 0;
        }

        sceneTime += safeDt;

        const st = getHotelState();
        const isObjView = viewState && typeof viewState === 'object';
        const frenzyState = window.HotelState && typeof window.HotelState.getFrenzyState === 'function'
            ? window.HotelState.getFrenzyState()
            : null;
        const isFrenzy = isObjView
            ? !!(viewState.isFrenzy || (frenzyState && frenzyState.active))
            : !!(viewState || (frenzyState && frenzyState.active));

        const dayClock = getDayClockSafe(viewState, st);
        const totalRooms = isObjView && typeof viewState.totalRooms === 'number'
            ? viewState.totalRooms
            : getTotalRoomsCount(st);
        const chapter = isObjView && typeof viewState.chapter === 'number'
            ? viewState.chapter
            : (st && st.story ? (st.story.chapter || 1) : 1);
        const lifetimeEarnings = st ? (st.lifetimeEarnings || 0) : 0;
        const hasDimension67 = getRoomCountSafe(st, 'dimension_67') > 0;
        const showPortal = lifetimeEarnings >= 1e6 || hasDimension67 || chapter >= 4 || dayClock.phase === 'cosmic67';

        updateBellSpring(safeDt);
        updateCrisis(safeDt, st, viewState);

        ctx.save();
        ctx.clearRect(0, 0, w, h);

        // Screen shake
        if (shakeTime > 0) {
            shakeTime -= rawDt;
            const sx = (Math.random() - 0.5) * shakeIntensity * 2;
            const sy = (Math.random() - 0.5) * shakeIntensity * 2;
            ctx.translate(sx, sy);
        } else if (isFrenzy) {
            const beat = Math.pow(Math.max(0, Math.sin(sceneTime * 14.0)), 3);
            const sx = Math.sin(sceneTime * 28) * (1.2 + beat * 2.4);
            const sy = Math.cos(sceneTime * 21) * (1.0 + beat * 2.0);
            ctx.translate(sx, sy);
        }

        // 1. Fondo 3D low-poly con mapeo cover exacto
        if (bgLoaded) {
            ctx.drawImage(bgImg, imgRect.x, imgRect.y, imgRect.w, imgRect.h);
        } else {
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#1e033d');
            grad.addColorStop(1, '#090016');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
        }

        // 2. Iluminacion dinamica Dia / Noche / Hora Cosmica 67
        drawDayNightAtmosphere(dayClock, isFrenzy);

        // 3. Evolucion visual tangible del lobby
        drawLobbyEvolution(st, totalRooms, chapter, isFrenzy);

        // 4. Portal dimensional detras de la puerta central 67
        if (showPortal) {
            drawDimensionalPortal(isFrenzy);
        }

        // 5. Lamparas de arana y destellos arcade
        drawChandeliers(totalRooms, isFrenzy, dayClock.phase);
        drawArcadeGlows(isFrenzy, dayClock.phase);

        // 6. Bola disco y haces de luz en Frenesi
        drawFrenzyDiscoBall(safeDt, isFrenzy);

        // 7. Motas de polvo neon
        updateAndDrawDust(safeDt, totalRooms, isFrenzy);

        // 8. Campana diegetica low-poly
        drawDiegeticBell(isFrenzy);

        // 9. Lluvia de particulas en Frenesi
        if (isFrenzy && Math.random() < 0.65) {
            particles.push({
                x: Math.random() * w,
                y: -8,
                vx: (Math.random() - 0.5) * 48,
                vy: 130 + Math.random() * 140,
                size: 4 + Math.random() * 3.5,
                color: Math.random() < 0.55 ? '#ffe600' : (Math.random() < 0.5 ? '#ff006e' : '#00f5ff'),
                life: 1.5,
                maxLife: 1.5
            });
        }

        // 10. Huespedes ambientales y Check-in Activo en el Mostrador
        updateGuests(safeDt, st, isFrenzy);
        drawGuests(st);
        updateCheckinQueue(safeDt, st, dayClock, isFrenzy);
        drawCheckinGuests();
        updateAndDrawAutoBeams(safeDt);

        // 11. Orbe/Cristal VIP dorado clickeable
        if (!bonusOrb) {
            bonusTimer -= safeDt;
            if (bonusTimer <= 0) {
                const bp = normToCanvas(0.18 + Math.random() * 0.64, 0.18 + Math.random() * 0.34);
                bonusOrb = {
                    x: Math.max(55, Math.min(w - 55, bp.x)),
                    y: Math.max(70, Math.min(h * 0.56, bp.y)),
                    ttl: 9.5,
                    phase: 0
                };
            }
        } else {
            bonusOrb.ttl -= safeDt;
            bonusOrb.phase += safeDt * 6;
            drawBonusCrystal(bonusOrb);
            if (bonusOrb.ttl <= 0) {
                bonusOrb = null;
                bonusTimer = 13 + Math.random() * 12;
            }
        }

        // 12. Crisis en Tiempo Real (sobre el mundo, bajo VFX de impacto)
        drawActiveCrisis();

        // 13. Ondas expansivas
        for (let i = rings.length - 1; i >= 0; i--) {
            const r = rings[i];
            r.life -= safeDt;
            if (r.life <= 0) {
                rings.splice(i, 1);
                continue;
            }
            const progress = 1 - r.life / r.maxLife;
            const rad = r.r + (r.maxR - r.r) * progress;
            ctx.save();
            ctx.globalAlpha = 1 - progress;
            ctx.strokeStyle = r.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // 14. Particulas poligonales retro
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx * safeDt;
            p.y += p.vy * safeDt;
            p.vy += 200 * safeDt;
            p.life -= safeDt;
            if (p.life <= 0) {
                particles.splice(i, 1);
                continue;
            }
            ctx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife || 1)));
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
        ctx.globalAlpha = 1;

        // 15. Particulas de recursos volando hacia el HUD
        updateAndDrawFlyingCoins(safeDt);

        // 16. Texto flotante en canvas
        updateAndDrawFloatTexts(safeDt);

        // 17. Lineas de velocidad arcade en Frenesi
        if (isFrenzy) {
            drawArcadeSpeedLines();
        }

        // 18. Flash sutil de Hit-Stop
        if (hitStopFlash > 0.05) {
            ctx.fillStyle = `rgba(255, 255, 255, ${hitStopFlash * 0.09})`;
            ctx.fillRect(0, 0, w, h);
        }

        // 19. Highlight de hotspot en hover + Tooltip PS1
        drawHoveredHotspot(rawDt);

        ctx.restore();
    }

    return {
        init,
        render,
        resize,
        pulseBell,
        pulseCenter,
        spawnFlyingCoins,
        spawnResourceParticles,
        triggerHitStop,
        triggerShake,
        spawnCanvasFloatText,
        getCheckinQueue,
        serveCheckinGuest,
        startCrisis,
        resolveCrisis,
        clickCrisisAction,
        getActiveCrisis,
        playHyperspaceCinematic
    };
})();
