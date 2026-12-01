// Escenario Interactivo Fullscreen (100vw x 100vh) con Mapeo Cover Exacto,
// Campana Diegética Low-Poly, Hotspots PS1, Huéspedes Vivos, Monedas Físicas y Frenesí x67
window.HotelStage = (function () {
    let canvas = null;
    let ctx = null;
    let bgImg = new Image();
    let bgLoaded = false;
    let initialized = false;

    // Callbacks normalizados
    let cb = {
        onBonusClick: null,
        onBellClick: null,
        onHotspotClick: null
    };

    // Rectángulo 'cover' de lobby_bg.jpg en coordenadas del canvas
    let imgRect = { x: 0, y: 0, w: 1280, h: 720 };

    // Estado de animación y efectos
    let sceneTime = 0;
    let shakeTime = 0;
    let shakeIntensity = 0;
    let bellSquash = 0;       // 0..1 impulso de squash & stretch
    let bellSquashVel = 0;
    let bellFlash = 0;        // destello al golpear la campana
    let discoDrop = 0;        // 0..1 descenso de la bola disco en Frenesí

    // Colecciones de VFX
    let particles = [];
    let rings = [];
    let flyingCoins = [];
    let dustMotes = [];

    // Hover y puntero
    let mouseCanvas = { x: -9999, y: -9999, inside: false };
    let hoveredHotspot = null;
    let hoveredRectIndex = 0;
    let hoveredBonus = false;
    let hoverAnim = 0;

    // Coordenadas normalizadas clave del fondo lobby_bg.jpg
    const BELL_NORM = { nx: 0.56, ny: 0.51 };
    const BELL_CLICK_BOX = { x1: 0.36, y1: 0.45, x2: 0.64, y2: 0.66 };
    const HUD_COIN_TARGET = { x: 110, y: 36 };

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

    // Hotspots interactivos del mundo (en coordenadas normalizadas de lobby_bg.jpg)
    const HOTSPOTS = [
        {
            id: 'bell',
            action: 'bell',
            label: '🔔 Tocar Campana (Espacio)',
            color: '#ffe600',
            rects: [{ x1: 0.37, y1: 0.46, x2: 0.63, y2: 0.65 }]
        },
        {
            id: 'minigames',
            action: 'minigames',
            label: '🎰 Casino & Minijuegos',
            color: '#ff006e',
            rects: [{ x1: 0.84, y1: 0.42, x2: 0.98, y2: 0.72 }]
        },
        {
            id: 'rooms',
            action: 'rooms',
            label: '🏨 Habitaciones',
            color: '#00f5ff',
            rects: [
                { x1: 0.16, y1: 0.27, x2: 0.39, y2: 0.52 },
                { x1: 0.61, y1: 0.28, x2: 0.83, y2: 0.53 }
            ]
        },
        {
            id: 'skills',
            action: 'skills',
            label: '⚡ Habilidades',
            color: '#c77dff',
            rects: [{ x1: 0.45, y1: 0.25, x2: 0.55, y2: 0.44 }]
        },
        {
            id: 'pipes',
            action: 'pipes',
            label: '🔧 Calibrar Tuberías',
            color: '#ffd166',
            rects: [{ x1: 0.10, y1: 0.04, x2: 0.30, y2: 0.36 }]
        },
        {
            id: 'vip',
            action: 'vip',
            label: '👑 Expedientes VIP',
            color: '#39ff14',
            rects: [{ x1: 0.03, y1: 0.47, x2: 0.18, y2: 0.66 }]
        }
    ];

    const BUBBLES = ['67!', '✨', '☕', '💎', '♪', '+$'];

    // Huéspedes poligonales en coordenadas normalizadas con máquina de estados
    let guests = [
        createGuest('ghost', 0.24, 0.74, 0.055, 0.0, null, null),
        createGuest('raccoon', 0.72, 0.79, 0.062, 1.5, null, null),
        createGuest('alien', 0.42, 0.85, 0.048, 3.1, null, null),
        createGuest('grandpa', 0.30, 0.77, 0.042, 2.2, 1000000, 'grandpa_lab'),
        createGuest('cat', 0.64, 0.88, 0.072, 4.0, 50000000, 'arcade_dungeon')
    ];

    function createGuest(id, nx, ny, speed, bob, unlockReq, buildingId) {
        return {
            id,
            nx,
            ny,
            targetNx: 0.46 + Math.random() * 0.14,
            targetNy: 0.69 + Math.random() * 0.05,
            speed,
            dir: Math.random() < 0.5 ? 1 : -1,
            bob,
            state: 'to_counter', // 'to_counter' | 'counter_pause' | 'roam' | 'to_door' | 'inside_room'
            stateTimer: 0,
            alpha: 1,
            droppedCoin: false,
            bubble: '',
            bubbleTtl: 0,
            unlockReq,
            buildingId
        };
    }

    // Orbe/Cristal VIP dorado
    let bonusOrb = null;
    let bonusTimer = 7;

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

    // -------------------------------------------------------------------------
    // Inicialización y Resize
    // -------------------------------------------------------------------------
    function initDustMotes() {
        dustMotes = [];
        const colors = ['#ffe600', '#00f5ff', '#ff006e', '#ffffff'];
        for (let i = 0; i < 34; i++) {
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
    }

    function init(callbacks) {
        if (typeof callbacks === 'function') {
            cb = { onBonusClick: callbacks, onBellClick: null, onHotspotClick: null };
        } else if (callbacks && typeof callbacks === 'object') {
            cb = {
                onBonusClick: callbacks.onBonusClick || null,
                onBellClick: callbacks.onBellClick || null,
                onHotspotClick: callbacks.onHotspotClick || null
            };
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
            initDustMotes();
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
    // Interacción: Hover & Click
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

    function updateHoverState() {
        if (!mouseCanvas.inside) {
            hoveredHotspot = null;
            hoveredBonus = false;
            if (canvas) canvas.style.cursor = 'default';
            return;
        }

        // Prioridad 1: Orbe VIP dorado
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

        // Prioridad 2: Hotspots del mundo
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
        const pos = getCanvasMousePos(e);
        const mx = pos.x;
        const my = pos.y;

        // 1. Orbe VIP dorado
        if (bonusOrb) {
            const hitRadius = Math.max(36, 42 * getWorldScale());
            const dist = Math.hypot(mx - bonusOrb.x, my - bonusOrb.y);
            if (dist < hitRadius) {
                spawnBurst(bonusOrb.x, bonusOrb.y, '#ffe600', 26);
                spawnRing(bonusOrb.x, bonusOrb.y, '#ffe600', 90);
                spawnFlyingCoins(bonusOrb.x, bonusOrb.y, 6);
                triggerShake(0.22, 6);
                bonusOrb = null;
                bonusTimer = 13 + Math.random() * 12;
                if (cb.onBonusClick) cb.onBonusClick(e.clientX, e.clientY);
                return;
            }
        }

        const { nx, ny } = canvasToNorm(mx, my);

        // 2. Campana o Mostrador (nx: 0.36..0.64, ny: 0.45..0.66)
        if (pointInBox(nx, ny, BELL_CLICK_BOX)) {
            pulseBell('#ffe600', false);
            triggerBellFallback(e.clientX, e.clientY);
            return;
        }

        // 3. Otros Hotspots del mundo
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

        // 4. Tap ambiental fuera de hotspots
        spawnBurst(mx, my, '#00f5ff', 7);
        spawnRing(mx, my, '#00f5ff', 42);
    }

    // -------------------------------------------------------------------------
    // VFX Públicos y Privados
    // -------------------------------------------------------------------------
    function spawnBurst(x, y, color = '#ffe600', count = 12) {
        if (particles.length > 260) {
            particles.splice(0, Math.min(particles.length, count));
        }
        for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
            const spd = 55 + Math.random() * 145;
            particles.push({
                x,
                y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 45,
                size: 3 + Math.random() * 4.5,
                color,
                life: 0.55 + Math.random() * 0.45,
                maxLife: 1.0
            });
        }
    }

    function spawnRing(x, y, color = '#00f5ff', maxR = 72) {
        rings.push({ x, y, r: 10, maxR, color, life: 0.46, maxLife: 0.46 });
    }

    function triggerShake(duration = 0.16, intensity = 4) {
        shakeTime = Math.max(shakeTime, duration);
        shakeIntensity = Math.max(shakeIntensity, intensity);
    }

    function pulseBell(color = '#ffe600', isCrit = false) {
        if (!canvas) return;
        const bp = normToCanvas(BELL_NORM.nx, BELL_NORM.ny);
        bellSquash = isCrit ? 0.55 : 0.36;
        bellSquashVel = isCrit ? -6.5 : -4.8;
        bellFlash = isCrit ? 1.0 : 0.7;

        spawnBurst(bp.x, bp.y - 6 * getWorldScale(), color, isCrit ? 26 : 14);
        spawnRing(bp.x, bp.y, color, isCrit ? 115 : 74);
        if (isCrit) {
            spawnRing(bp.x, bp.y, '#ff006e', 88);
            triggerShake(0.24, 7);
        }
    }

    // Alias retrocompatible
    function pulseCenter(color, isCrit = false) {
        pulseBell(color, isCrit);
    }

    function spawnFlyingCoins(x, y, count = 3) {
        if (!canvas) return;
        const bellPos = normToCanvas(BELL_NORM.nx, BELL_NORM.ny);
        const startX = (x === undefined || x === null) ? bellPos.x : x;
        const startY = (y === undefined || y === null) ? (bellPos.y - 10 * getWorldScale()) : y;
        const n = Math.max(1, Math.min(18, Math.round(count || 3)));

        if (flyingCoins.length > 75) {
            flyingCoins.splice(0, flyingCoins.length - 60);
        }

        for (let i = 0; i < n; i++) {
            const ox = (Math.random() - 0.5) * 34;
            const oy = (Math.random() - 0.5) * 18;
            const sx = startX + ox;
            const sy = startY + oy;
            const tx = HUD_COIN_TARGET.x + (Math.random() - 0.5) * 14;
            const ty = HUD_COIN_TARGET.y + (Math.random() - 0.5) * 10;
            const midX = (sx + tx) * 0.5 + (Math.random() - 0.5) * 180;
            const midY = Math.min(sy, ty) - (80 + Math.random() * 140);

            flyingCoins.push({
                sx,
                sy,
                cx: midX,
                cy: midY,
                tx,
                ty,
                t: 0,
                duration: 0.62 + Math.random() * 0.32,
                spin: Math.random() * Math.PI * 2,
                spinSpeed: 12 + Math.random() * 8,
                size: 6 + Math.random() * 3
            });
        }
    }

    // -------------------------------------------------------------------------
    // Progresión Visual y Elementos Ambientales
    // -------------------------------------------------------------------------
    function drawChandeliers(totalRooms, isFrenzy) {
        const scale = getWorldScale();
        const levelFactor = Math.min(1, 0.22 + Math.log10(totalRooms + 1) * 0.42);
        const radiusBase = (58 + levelFactor * 74) * scale;

        for (let i = 0; i < CHANDELIERS.length; i++) {
            const ch = CHANDELIERS[i];
            const pos = normToCanvas(ch.nx, ch.ny);
            const flicker = 0.88 + Math.sin(sceneTime * 4.2 + ch.phase) * 0.12;
            const rad = radiusBase * flicker * (isFrenzy ? 1.25 : 1);

            ctx.save();
            const grad = ctx.createRadialGradient(pos.x, pos.y, 4 * scale, pos.x, pos.y, rad);
            if (isFrenzy) {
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

            // Destello estrella PS1 al subir de nivel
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

    function drawArcadeGlows(isFrenzy) {
        const scale = getWorldScale();
        for (let i = 0; i < ARCADE_SCREENS.length; i++) {
            const scr = ARCADE_SCREENS[i];
            const pos = normToCanvas(scr.nx, scr.ny);
            const sw = scr.nw * imgRect.w;
            const sh = scr.nh * imgRect.h;
            const blink = 0.45 + 0.55 * Math.abs(Math.sin(sceneTime * (isFrenzy ? 9 : 3.2) + scr.phase));

            ctx.save();
            // Resplandor neón de pantalla
            const grad = ctx.createRadialGradient(pos.x, pos.y, 2, pos.x, pos.y, Math.max(sw, sh) * 1.45);
            grad.addColorStop(0, scr.color);
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.globalAlpha = (isFrenzy ? 0.52 : 0.26) * blink;
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, Math.max(sw, sh) * 1.45, 0, Math.PI * 2);
            ctx.fill();

            // Barrido scanline retro dentro de la pantalla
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

        // Aura externa violeta/cian
        const outerGrad = ctx.createRadialGradient(0, 0, 6 * scale, 0, 0, ry * 1.45);
        outerGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        outerGrad.addColorStop(0.28, 'rgba(0, 245, 255, 0.58)');
        outerGrad.addColorStop(0.62, 'rgba(181, 23, 158, 0.45)');
        outerGrad.addColorStop(1, 'rgba(18, 0, 42, 0)');
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 1.45, ry * 1.35, 0, 0, Math.PI * 2);
        ctx.fill();

        // Anillos poligonales giratorios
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

        // Fragmentos orbitando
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
        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Campana Diegética Low-Poly sobre el Mostrador
    // -------------------------------------------------------------------------
    function updateBellSpring(dt) {
        // Muelle amortiguado para squash & stretch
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

        // Squash & stretch: cuando bellSquash > 0 se aplasta (más ancha, menos alta)
        const sx = 1 + bellSquash * 0.42;
        const sy = Math.max(0.62, 1 - bellSquash * 0.36);

        ctx.save();
        ctx.translate(Math.round(pos.x), Math.round(pos.y));

        // Aura pulsante bajo/detrás de la campana
        const auraR = (38 + pulse * 14 + (isBellHover ? 12 : 0)) * scale;
        const auraGrad = ctx.createRadialGradient(0, -4 * scale, 4 * scale, 0, -4 * scale, auraR);
        auraGrad.addColorStop(0, isFrenzy ? 'rgba(255, 0, 110, 0.72)' : 'rgba(255, 230, 0, 0.62)');
        auraGrad.addColorStop(0.55, isBellHover ? 'rgba(0, 245, 255, 0.36)' : 'rgba(255, 0, 110, 0.22)');
        auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, -4 * scale, auraR, 0, Math.PI * 2);
        ctx.fill();

        // Sombra sobre el mostrador
        ctx.fillStyle = 'rgba(8, 0, 20, 0.58)';
        ctx.beginPath();
        ctx.ellipse(0, 9 * scale, 26 * scale * sx, 7.5 * scale, 0, 0, Math.PI * 2);
        ctx.fill();

        // Aplicar squash & stretch anclado a la base
        ctx.translate(0, 7 * scale);
        ctx.scale(sx * scale, sy * scale);
        ctx.translate(0, -7 * scale);

        // Base / pedestal low-poly oscuro con borde dorado
        ctx.fillStyle = '#3d1f00';
        ctx.beginPath();
        ctx.moveTo(-24, 6);
        ctx.lineTo(-20, 11);
        ctx.lineTo(20, 11);
        ctx.lineTo(24, 6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#b87400';
        ctx.beginPath();
        ctx.moveTo(-22, 2);
        ctx.lineTo(22, 2);
        ctx.lineTo(24, 6);
        ctx.lineTo(-24, 6);
        ctx.closePath();
        ctx.fill();

        // Cúpula dorada low-poly (cara principal)
        ctx.fillStyle = bellFlash > 0.1 ? '#fff7b2' : '#ffcf24';
        ctx.beginPath();
        ctx.moveTo(-20, 2);
        ctx.lineTo(-17, -10);
        ctx.lineTo(-8, -19);
        ctx.lineTo(8, -19);
        ctx.lineTo(17, -10);
        ctx.lineTo(20, 2);
        ctx.closePath();
        ctx.fill();

        // Faceta izquierda con reflejo magenta neón
        ctx.fillStyle = 'rgba(255, 0, 110, 0.52)';
        ctx.beginPath();
        ctx.moveTo(-20, 2);
        ctx.lineTo(-17, -10);
        ctx.lineTo(-8, -19);
        ctx.lineTo(-5, -10);
        ctx.lineTo(-9, 2);
        ctx.closePath();
        ctx.fill();

        // Faceta derecha con reflejo cian neón
        ctx.fillStyle = 'rgba(0, 245, 255, 0.52)';
        ctx.beginPath();
        ctx.moveTo(20, 2);
        ctx.lineTo(17, -10);
        ctx.lineTo(8, -19);
        ctx.lineTo(6, -10);
        ctx.lineTo(10, 2);
        ctx.closePath();
        ctx.fill();

        // Faceta central brillante especular
        ctx.fillStyle = '#fff5a5';
        ctx.beginPath();
        ctx.moveTo(-5, -18);
        ctx.lineTo(4, -18);
        ctx.lineTo(6, -8);
        ctx.lineTo(-3, -8);
        ctx.closePath();
        ctx.fill();

        // Contorno crisp PS1
        ctx.strokeStyle = isBellHover ? '#00f5ff' : '#fff0a6';
        ctx.lineWidth = isBellHover ? 2 : 1.3;
        ctx.beginPath();
        ctx.moveTo(-20, 2);
        ctx.lineTo(-17, -10);
        ctx.lineTo(-8, -19);
        ctx.lineTo(8, -19);
        ctx.lineTo(17, -10);
        ctx.lineTo(20, 2);
        ctx.closePath();
        ctx.stroke();

        // Botón percutor superior (se hunde ligeramente al golpear)
        const btnOffset = Math.max(0, bellSquash * 6);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(-3, -24 + btnOffset, 6, 5);
        ctx.fillStyle = '#ff006e';
        ctx.beginPath();
        ctx.moveTo(-7, -24 + btnOffset);
        ctx.lineTo(7, -24 + btnOffset);
        ctx.lineTo(5, -28 + btnOffset);
        ctx.lineTo(-5, -28 + btnOffset);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Huéspedes Poligonales Vivos
    // -------------------------------------------------------------------------
    function isGuestUnlocked(g, st) {
        if (!g.unlockReq) return true;
        if (!st) return false;
        const hasBuilding = g.buildingId && st.buildingCounts && st.buildingCounts[g.buildingId] > 0;
        return st.lifetimeEarnings >= g.unlockReq || hasBuilding;
    }

    function pickNextGuestGoal(g) {
        const roll = Math.random();
        if (roll < 0.48) {
            // Ir al mostrador a dejar propina
            g.state = 'to_counter';
            g.targetNx = 0.39 + Math.random() * 0.22;
            g.targetNy = 0.67 + Math.random() * 0.06;
            g.droppedCoin = false;
        } else if (roll < 0.72) {
            // Entrar por una puerta del hotel
            const door = DOORS_NORM[Math.floor(Math.random() * DOORS_NORM.length)];
            g.state = 'to_door';
            g.targetNx = door.nx;
            g.targetNy = door.ny + 0.08;
        } else {
            // Pasear por el vestíbulo
            g.state = 'roam';
            g.targetNx = 0.14 + Math.random() * 0.72;
            g.targetNy = 0.72 + Math.random() * 0.17;
        }
    }

    function updateGuests(dt, st, isFrenzy) {
        const speedMul = isFrenzy ? 2.0 : 1.0;

        for (let i = 0; i < guests.length; i++) {
            const g = guests[i];
            if (!isGuestUnlocked(g, st)) continue;

            if (g.bubbleTtl > 0) {
                g.bubbleTtl -= dt;
            } else if (g.state !== 'inside_room' && Math.random() < dt * 0.10) {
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

            if (g.state === 'counter_pause') {
                g.bob += dt * 2.8;
                g.stateTimer -= dt;
                if (!g.droppedCoin && g.stateTimer < 0.9) {
                    g.droppedCoin = true;
                    g.bubble = Math.random() < 0.5 ? '67!' : '+$';
                    g.bubbleTtl = 1.6;
                    const gp = normToCanvas(g.nx, g.ny);
                    spawnFlyingCoins(gp.x, gp.y - 18 * getWorldScale(), isFrenzy ? 3 : 1);
                }
                if (g.stateTimer <= 0) {
                    pickNextGuestGoal(g);
                }
                continue;
            }

            // Movimiento hacia el objetivo
            const dx = g.targetNx - g.nx;
            const dy = g.targetNy - g.ny;
            const dist = Math.hypot(dx, dy);

            if (dist < 0.014) {
                if (g.state === 'to_counter') {
                    g.state = 'counter_pause';
                    g.stateTimer = 1.2 + Math.random() * 1.0;
                    g.droppedCoin = false;
                } else if (g.state === 'to_door') {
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
            ctx.moveTo(0, -24);
            ctx.lineTo(14, -12);
            ctx.lineTo(16, 12);
            ctx.lineTo(8, 7);
            ctx.lineTo(0, 14);
            ctx.lineTo(-8, 7);
            ctx.lineTo(-16, 12);
            ctx.lineTo(-14, -12);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Sombrero de copa
            ctx.fillStyle = '#240046';
            ctx.fillRect(-10, -28, 20, 4);
            ctx.fillRect(-7, -39, 14, 11);
            ctx.fillStyle = '#ff006e';
            ctx.fillRect(-7, -31, 14, 2);

            // Ojos
            ctx.fillStyle = '#090114';
            ctx.fillRect(-6, -12, 4, 5);
            ctx.fillRect(3, -12, 4, 5);
        } else if (g.id === 'raccoon') {
            ctx.fillStyle = '#7c8496';
            ctx.beginPath();
            ctx.moveTo(-12, 4);
            ctx.lineTo(-26, -4);
            ctx.lineTo(-22, 10);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#8d99ae';
            ctx.beginPath();
            ctx.moveTo(0, -20);
            ctx.lineTo(14, -6);
            ctx.lineTo(12, 13);
            ctx.lineTo(-12, 13);
            ctx.lineTo(-14, -6);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#5c6475';
            ctx.beginPath();
            ctx.moveTo(-12, -16); ctx.lineTo(-14, -27); ctx.lineTo(-4, -20); ctx.closePath(); ctx.fill();
            ctx.beginPath();
            ctx.moveTo(12, -16); ctx.lineTo(14, -27); ctx.lineTo(4, -20); ctx.closePath(); ctx.fill();

            ctx.fillStyle = '#1d1e2c';
            ctx.fillRect(-11, -13, 22, 7);
            ctx.fillStyle = '#ffe600';
            ctx.fillRect(-7, -11, 4, 3);
            ctx.fillRect(3, -11, 4, 3);

            ctx.fillStyle = '#ff006e';
            ctx.beginPath();
            ctx.moveTo(0, 1); ctx.lineTo(-7, -3); ctx.lineTo(-7, 5); ctx.closePath(); ctx.fill();
            ctx.beginPath();
            ctx.moveTo(0, 1); ctx.lineTo(7, -3); ctx.lineTo(7, 5); ctx.closePath(); ctx.fill();
        } else if (g.id === 'alien') {
            ctx.strokeStyle = '#39ff14';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, -22);
            ctx.lineTo(0, -33);
            ctx.stroke();
            ctx.fillStyle = '#ff006e';
            ctx.beginPath();
            ctx.arc(0, -34, 3.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#7209b7';
            ctx.beginPath();
            ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.lineTo(13, 14); ctx.lineTo(-13, 14); ctx.closePath(); ctx.fill();

            ctx.fillStyle = '#39ff14';
            ctx.beginPath();
            ctx.moveTo(0, -24);
            ctx.lineTo(13, -14);
            ctx.lineTo(9, -2);
            ctx.lineTo(-9, -2);
            ctx.lineTo(-13, -14);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#090114';
            ctx.fillRect(-8, -15, 6, 4);
            ctx.fillRect(2, -15, 6, 4);
        } else if (g.id === 'grandpa') {
            ctx.fillStyle = '#00f5ff';
            ctx.beginPath();
            ctx.moveTo(0, -24); ctx.lineTo(13, -10); ctx.lineTo(11, 13); ctx.lineTo(-11, 13); ctx.lineTo(-13, -10); ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = '#ffe600';
            ctx.fillRect(-8, -14, 6, 4);
            ctx.fillRect(2, -14, 6, 4);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-7, -7, 14, 3);
        } else if (g.id === 'cat') {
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

            // Sombra en el piso
            ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
            ctx.beginPath();
            ctx.ellipse(drawX, pos.y + 15 * depthScale, 15 * depthScale, 5.5 * depthScale, 0, 0, Math.PI * 2);
            ctx.fill();

            drawLowPolyGuest(g, drawX, drawY, g.dir, depthScale);

            // Bocadillo retro
            if (g.bubbleTtl > 0) {
                ctx.fillStyle = 'rgba(14, 0, 34, 0.90)';
                ctx.strokeStyle = '#00f5ff';
                ctx.lineWidth = 1.5;
                const bx = drawX;
                const by = drawY - 36 * depthScale;
                const bw = 38;
                const bh = 20;
                ctx.beginPath();
                if (ctx.roundRect) {
                    ctx.roundRect(bx - bw * 0.5, by - bh * 0.5, bw, bh, 5);
                } else {
                    ctx.rect(bx - bw * 0.5, by - bh * 0.5, bw, bh);
                }
                ctx.fill();
                ctx.stroke();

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
        ctx.moveTo(0, -18);
        ctx.lineTo(13, 0);
        ctx.lineTo(0, 18);
        ctx.lineTo(-13, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff9c4';
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(13, 0);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Frenesí x67: Bola Disco, Haces de Luz y Speed Lines Arcade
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

        // Haces de luz volumétricos rotatorios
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
            ctx.moveTo(0, 0);
            ctx.lineTo(beamLen, -42 * scale);
            ctx.lineTo(beamLen, 42 * scale);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // Cable del techo
        ctx.strokeStyle = '#d8e2ff';
        ctx.lineWidth = Math.max(2, 3 * scale);
        ctx.beginPath();
        ctx.moveTo(pos.x, 0);
        ctx.lineTo(pos.x, pos.y - radius);
        ctx.stroke();

        // Esfera base de la bola disco
        ctx.translate(pos.x, pos.y);
        ctx.fillStyle = '#2b1055';
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();

        // Facetas low-poly giratorias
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

        // Contorno brillante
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
    // Hotspots: Contorno Neón & Tooltip Retro PS1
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

        // Relleno suave neón
        ctx.globalAlpha = 0.11 * hoverAnim * pulse;
        ctx.fillStyle = color;
        ctx.fillRect(tl.x, tl.y, rw, rh);

        // Contorno neón punteado/suave
        ctx.globalAlpha = 0.85 * hoverAnim;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.strokeRect(tl.x, tl.y, rw, rh);

        // Esquinas estilo visor PS1
        const corner = Math.max(10, Math.min(20, Math.min(rw, rh) * 0.22));
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        // Top-left
        ctx.moveTo(tl.x, tl.y + corner); ctx.lineTo(tl.x, tl.y); ctx.lineTo(tl.x + corner, tl.y);
        // Top-right
        ctx.moveTo(br.x - corner, tl.y); ctx.lineTo(br.x, tl.y); ctx.lineTo(br.x, tl.y + corner);
        // Bottom-right
        ctx.moveTo(br.x, br.y - corner); ctx.lineTo(br.x, br.y); ctx.lineTo(br.x - corner, br.y);
        // Bottom-left
        ctx.moveTo(tl.x + corner, br.y); ctx.lineTo(tl.x, br.y); ctx.lineTo(tl.x, br.y - corner);
        ctx.stroke();

        // Tooltip retro PS1 sobre el objeto
        ctx.shadowBlur = 0;
        const fontSize = Math.max(12, Math.round(13 * getWorldScale()));
        ctx.font = `bold ${fontSize}px "Courier New", monospace`;
        const text = hoveredHotspot.label;
        const textW = ctx.measureText(text).width;
        const padX = 14;
        const boxW = textW + padX * 2;
        const boxH = fontSize + 16;

        let tipX = tl.x + rw * 0.5 - boxW * 0.5;
        let tipY = tl.y - boxH - 12 - (1 - hoverAnim) * 6;

        // Mantener el tooltip dentro del canvas
        tipX = Math.max(12, Math.min(canvas.width - boxW - 12, tipX));
        if (tipY < 14) {
            tipY = br.y + 12;
        }

        // Sombra dura retro
        ctx.globalAlpha = 0.92 * hoverAnim;
        ctx.fillStyle = '#050010';
        ctx.fillRect(Math.round(tipX + 4), Math.round(tipY + 4), Math.round(boxW), Math.round(boxH));

        // Caja PS1
        ctx.fillStyle = 'rgba(13, 3, 32, 0.94)';
        ctx.fillRect(Math.round(tipX), Math.round(tipY), Math.round(boxW), Math.round(boxH));

        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(tipX), Math.round(tipY), Math.round(boxW), Math.round(boxH));

        // Borde interior pixelado
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(tipX + 3), Math.round(tipY + 3), Math.round(boxW - 6), Math.round(boxH - 6));

        // Texto del tooltip
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, Math.round(tipX + boxW * 0.5), Math.round(tipY + boxH * 0.5 + 1));

        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Monedas Físicas Voladoras hacia el HUD
    // -------------------------------------------------------------------------
    function updateAndDrawFlyingCoins(dt) {
        if (flyingCoins.length === 0) return;

        ctx.save();
        for (let i = flyingCoins.length - 1; i >= 0; i--) {
            const c = flyingCoins[i];
            c.t += dt / c.duration;
            c.spin += c.spinSpeed * dt;

            if (c.t >= 1) {
                spawnBurst(c.tx, c.ty, '#ffe600', 4);
                flyingCoins.splice(i, 1);
                continue;
            }

            // Curva cuadrática de Bézier con ease-in-out
            const u = 1 - c.t;
            const x = u * u * c.sx + 2 * u * c.t * c.cx + c.t * c.t * c.tx;
            const y = u * u * c.sy + 2 * u * c.t * c.cy + c.t * c.t * c.ty;

            const rx = Math.max(2, Math.abs(Math.cos(c.spin)) * c.size);
            const ry = c.size;

            // Halo dorado
            ctx.fillStyle = 'rgba(255, 230, 0, 0.28)';
            ctx.beginPath();
            ctx.arc(x, y, c.size * 1.6, 0, Math.PI * 2);
            ctx.fill();

            // Moneda giratoria
            ctx.fillStyle = '#ffe600';
            ctx.strokeStyle = '#b86b00';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Destello interior
            ctx.fillStyle = '#fff9c4';
            ctx.fillRect(x - rx * 0.35, y - ry * 0.45, Math.max(1.2, rx * 0.5), ry * 0.7);
        }
        ctx.restore();
    }

    // -------------------------------------------------------------------------
    // Bucle de Render Principal
    // -------------------------------------------------------------------------
    function render(dt, isFrenzy) {
        if (!ctx || !canvas) return;
        const safeDt = Math.min(0.1, Math.max(0.001, dt || 0.016));
        const w = canvas.width;
        const h = canvas.height;
        sceneTime += safeDt;

        const st = window.HotelState ? window.HotelState.getState() : null;
        const totalRooms = st && st.buildingCounts
            ? Object.values(st.buildingCounts).reduce((a, b) => a + b, 0)
            : 0;
        const lifetimeEarnings = st ? (st.lifetimeEarnings || 0) : 0;
        const hasDimension67 = !!(st && st.buildingCounts && st.buildingCounts.dimension_67 > 0);
        const showPortal = lifetimeEarnings >= 1e6 || hasDimension67;

        updateBellSpring(safeDt);

        ctx.save();
        ctx.clearRect(0, 0, w, h);

        // Screen shake (críticos / Frenesí rítmico suave a ~134 BPM)
        if (shakeTime > 0) {
            shakeTime -= safeDt;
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
            ctx.fillStyle = isFrenzy
                ? `rgba(255, 0, 110, ${0.14 + Math.sin(sceneTime * 14) * 0.07})`
                : 'rgba(10, 0, 24, 0.14)';
            ctx.fillRect(0, 0, w, h);
        } else {
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#1e033d');
            grad.addColorStop(1, '#090016');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
        }

        // 2. Portal dimensional detrás de la puerta central 67
        if (showPortal) {
            drawDimensionalPortal(isFrenzy);
        }

        // 3. Progresión visual: lámparas de araña y destellos arcade
        drawChandeliers(totalRooms, isFrenzy);
        drawArcadeGlows(isFrenzy);

        // 4. Bola disco y haces de luz en Modo Frenesí x67
        drawFrenzyDiscoBall(safeDt, isFrenzy);

        // 5. Motas de polvo neón ambientales
        updateAndDrawDust(safeDt, totalRooms, isFrenzy);

        // 6. Campana diegética low-poly sobre el mostrador
        drawDiegeticBell(isFrenzy);

        // 7. Lluvia de monedas/partículas doradas en Frenesí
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

        // 8. Huéspedes poligonales animados
        updateGuests(safeDt, st, isFrenzy);
        drawGuests(st);

        // 9. Orbe/Cristal VIP dorado clickeable
        if (!bonusOrb) {
            bonusTimer -= safeDt;
            if (bonusTimer <= 0) {
                const bp = normToCanvas(
                    0.18 + Math.random() * 0.64,
                    0.18 + Math.random() * 0.34
                );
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

        // 10. Ondas expansivas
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

        // 11. Partículas poligonales retro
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

        // 12. Monedas voladoras hacia el HUD
        updateAndDrawFlyingCoins(safeDt);

        // 13. Líneas de velocidad arcade en Frenesí
        if (isFrenzy) {
            drawArcadeSpeedLines();
        }

        // 14. Highlight de hotspot en hover + Tooltip PS1
        drawHoveredHotspot(safeDt);

        ctx.restore();
    }

    return {
        init,
        render,
        pulseBell,
        pulseCenter,
        spawnFlyingCoins,
        triggerShake,
        resize
    };
})();
