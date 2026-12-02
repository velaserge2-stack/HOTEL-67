// Minijuegos Interactivos de Hotel 67 v2 (Cero Emojis, Cooldowns Persistidos, Recompensas Acotadas)
// Tragamonedas Cosmica 67, Calibrador de Tuberias, Caceria de Mapaches y Ruleta Vectorial Canvas
window.HotelMinigames = (function () {
    const COOLDOWN_MS = {
        slots: 6000,
        pipes: 18000,
        raccoons: 45000,
        wheel: 60000
    };

    const SLOT_SYMBOLS = [
        { id: '6', text: '6', icon: null, color: '#ffe600' },
        { id: '7', text: '7', icon: null, color: '#00f5ff' },
        { id: 'diamond', text: 'DIA', icon: 'diamond', color: '#00f5ff' },
        { id: 'raccoon', text: 'MAP', icon: 'raccoon', color: '#c77dff' },
        { id: 'ghost', text: 'ESP', icon: 'ghost', color: '#8ef9ff' },
        { id: 'portal', text: 'P67', icon: 'portal', color: '#ff006e' }
    ];

    const WHEEL_SECTORS = [
        { label: 'x67', icon: 'star', color: '#ffe600', text: '#16002b', type: 'jackpot' },
        { label: 'NADA', icon: 'raccoon', color: '#240046', text: '#c3b5d9', type: 'miss' },
        { label: 'BONO', icon: 'coin', color: '#39ff14', text: '#081c08', type: 'bonus' },
        { label: 'FRENESI', icon: 'bolt', color: '#ff006e', text: '#ffffff', type: 'frenzy' },
        { label: 'ECTO+', icon: 'diamond', color: '#00f5ff', text: '#090114', type: 'ecto' },
        { label: 'NADA', icon: 'raccoon', color: '#3c096c', text: '#c3b5d9', type: 'miss' },
        { label: 'FRENESI', icon: 'bolt', color: '#ff7b00', text: '#16002b', type: 'frenzy' },
        { label: 'BONO+', icon: 'coin', color: '#9d4edd', text: '#ffffff', type: 'bonus' }
    ];

    let initialized = false;
    let activeGame = null;
    let cb = {
        onToast: null,
        onWin: null,
        onOpen: null,
        onClose: null
    };

    let slotSpinning = false;
    let wheelSpinning = false;
    let wheelAngle = 0;
    let wheelLedStep = 0;
    let wheelLedAcc = 0;
    let winningSectorIdx = -1;
    let wheelGlowUntil = 0;
    let highlightTimer = null;

    let raccoonActive = false;
    let raccoonScore = 0;
    let raccoonTimeLeft = 10;
    let raccoonMoveTimer = null;
    let raccoonCountdownTimer = null;

    let pipeNeedle = 0;
    let pipeDir = 1;

    // -------------------------------------------------------------------------
    // Helpers de Estado, Iconos y Audio
    // -------------------------------------------------------------------------
    function getHotelState() {
        return window.HotelState && typeof window.HotelState.getState === 'function'
            ? window.HotelState.getState()
            : null;
    }

    function ensureMinigameState() {
        const st = getHotelState();
        if (!st) return null;
        if (!st.minigames || typeof st.minigames !== 'object') {
            st.minigames = {
                cooldowns: { slots: 0, pipes: 0, raccoons: 0, wheel: 0 },
                slotBet: 50,
                playsCount: { slots: 0, pipes: 0, raccoons: 0, wheel: 0 }
            };
        }
        if (!st.minigames.cooldowns) {
            st.minigames.cooldowns = { slots: 0, pipes: 0, raccoons: 0, wheel: 0 };
        }
        if (!st.minigames.playsCount) {
            st.minigames.playsCount = { slots: 0, pipes: 0, raccoons: 0, wheel: 0 };
        }
        return st;
    }

    function recordPlay(gameId) {
        const st = ensureMinigameState();
        if (!st) return;
        st.minigames.playsCount[gameId] = (st.minigames.playsCount[gameId] || 0) + 1;
        st.minigames.cooldowns[gameId] = Date.now() + (COOLDOWN_MS[gameId] || 10000);
    }

    function recordWin() {
        const st = getHotelState();
        if (!st) return;
        if (st.stats && typeof st.stats.minigameWins === 'number') {
            st.stats.minigameWins++;
        } else if (typeof st.minigameWins === 'number') {
            st.minigameWins++;
        }
    }

    function getCooldownRemaining(gameId) {
        const st = ensureMinigameState();
        if (!st || !st.minigames.cooldowns) return 0;
        const until = Number(st.minigames.cooldowns[gameId] || 0);
        const remMs = until - Date.now();
        return remMs > 0 ? Math.ceil(remMs / 1000) : 0;
    }

    function canPlay(gameId) {
        if (gameId === 'slots' && slotSpinning) return false;
        if (gameId === 'wheel' && wheelSpinning) return false;
        if (gameId === 'raccoons' && raccoonActive) return false;
        return getCooldownRemaining(gameId) <= 0;
    }

    function formatNum(n) {
        if (window.HotelState && typeof window.HotelState.formatNumber === 'function') {
            return window.HotelState.formatNumber(n);
        }
        return String(Math.round(n));
    }

    function grantResource(type, amount) {
        if (!window.HotelState || amount <= 0) return;
        if (typeof window.HotelState.addResource === 'function') {
            window.HotelState.addResource(type, amount, { source: 'minigame' });
        } else if (type === 'coins' && typeof window.HotelState.addCoins === 'function') {
            window.HotelState.addCoins(amount);
        }
    }

    function notifyToast(msg) {
        if (cb.onToast) cb.onToast(msg);
    }

    function safeSfx(sfxName, opts) {
        if (!window.AudioSys) return;
        if (typeof window.AudioSys.playSfx === 'function') {
            window.AudioSys.playSfx(sfxName, opts);
            return;
        }
        const map = {
            slot_spin: 'playSpin',
            win_jingle: 'playWin',
            milestone_fanfare: 'playFanfare',
            crit_hit: 'playCrit',
            coin_pickup: 'playCoin',
            buy_item: 'playBuy',
            ui_open: 'playMenuClick',
            ui_hover: 'playHover',
            error_buzz: 'playError'
        };
        const fn = map[sfxName];
        if (fn && typeof window.AudioSys[fn] === 'function') {
            window.AudioSys[fn]();
        }
    }

    function getIconHtml(name, size = 24, color = 'currentColor') {
        if (window.HotelIcons && typeof window.HotelIcons.get === 'function') {
            return window.HotelIcons.get(name, { size, color });
        }
        // Fallback SVG vectorial limpio (cero emojis)
        return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" aria-hidden="true"><polygon points="12,2 21,12 12,22 3,12"/></svg>`;
    }

    function renderSlotSymbol(el, sym) {
        if (!el || !sym) return;
        if (sym.icon) {
            el.innerHTML = getIconHtml(sym.icon, 26, sym.color);
        } else {
            el.innerHTML = `<span style="color:${sym.color};font-weight:900;">${sym.text}</span>`;
        }
    }

    // -------------------------------------------------------------------------
    // Ruleta Vectorial Canvas (Sin Emojis + Ticks Reales por Sector)
    // -------------------------------------------------------------------------
    function drawWheelSectorIcon(ctx, icon, x, y, color) {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;

        if (icon === 'star') {
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const rad = i % 2 === 0 ? 5.5 : 2.3;
                const a = (Math.PI * 2 * i) / 8;
                const px = Math.cos(a) * rad;
                const py = Math.sin(a) * rad;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
        } else if (icon === 'bolt') {
            ctx.beginPath();
            ctx.moveTo(2, -5.5);
            ctx.lineTo(-4, 0.5);
            ctx.lineTo(0.5, 0.5);
            ctx.lineTo(-2, 5.5);
            ctx.lineTo(4, -0.5);
            ctx.lineTo(-0.5, -0.5);
            ctx.closePath();
            ctx.fill();
        } else if (icon === 'diamond') {
            ctx.beginPath();
            ctx.moveTo(0, -5.5);
            ctx.lineTo(4.5, 0);
            ctx.lineTo(0, 5.5);
            ctx.lineTo(-4.5, 0);
            ctx.closePath();
            ctx.fill();
        } else if (icon === 'coin') {
            ctx.beginPath();
            ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, 0, 2, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // raccoon mask vector
            ctx.beginPath();
            ctx.moveTo(-5, -2);
            ctx.lineTo(-2, -5);
            ctx.lineTo(2, -5);
            ctx.lineTo(5, -2);
            ctx.lineTo(4, 4);
            ctx.lineTo(-4, 4);
            ctx.closePath();
            ctx.stroke();
        }
        ctx.restore();
    }

    function getPointerSectorIndex(angle) {
        const slice = (Math.PI * 2) / WHEEL_SECTORS.length;
        const pointerAngle = -Math.PI / 2;
        const normalized = ((pointerAngle - angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        return Math.floor(normalized / slice) % WHEEL_SECTORS.length;
    }

    function drawWheel(angle) {
        const canvas = document.getElementById('wheel-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        const cx = w / 2;
        const cy = h / 2;
        const outerR = Math.min(cx, cy) - 2;
        const rimWidth = 11;
        const r = outerR - rimWidth;
        const slice = (Math.PI * 2) / WHEEL_SECTORS.length;
        const now = performance.now();
        const isGlowing = winningSectorIdx >= 0 && now < wheelGlowUntil;
        const glowPulse = isGlowing ? (0.55 + 0.45 * Math.sin(now * 0.018)) : 0;

        ctx.clearRect(0, 0, w, h);

        // Aro metalico biselado exterior
        const bevelGrad = ctx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR);
        bevelGrad.addColorStop(0, '#f4f6ff');
        bevelGrad.addColorStop(0.28, '#9aa4c2');
        bevelGrad.addColorStop(0.55, '#3b2b59');
        bevelGrad.addColorStop(0.82, '#c8d0eb');
        bevelGrad.addColorStop(1, '#1e1233');

        ctx.beginPath();
        ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
        ctx.fillStyle = bevelGrad;
        ctx.fill();
        ctx.strokeStyle = '#090114';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
        ctx.fillStyle = '#120624';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Sectores
        WHEEL_SECTORS.forEach((sec, i) => {
            const start = angle + i * slice;
            const end = start + slice;

            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, r, start, end);
            ctx.closePath();
            ctx.fillStyle = sec.color;
            ctx.fill();
            ctx.strokeStyle = '#090114';
            ctx.lineWidth = 2;
            ctx.stroke();

            if (isGlowing && i === winningSectorIdx) {
                ctx.save();
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.arc(cx, cy, r, start, end);
                ctx.closePath();
                ctx.fillStyle = `rgba(255, 255, 255, ${0.22 + glowPulse * 0.28})`;
                ctx.fill();
                ctx.lineWidth = 3;
                ctx.strokeStyle = `rgba(255, 230, 0, ${0.7 + glowPulse * 0.3})`;
                ctx.shadowColor = '#ffe600';
                ctx.shadowBlur = 12;
                ctx.stroke();
                ctx.restore();
            }

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(start + slice / 2);
            drawWheelSectorIcon(ctx, sec.icon, r - 14, 0, sec.text);
            ctx.fillStyle = sec.text;
            ctx.font = 'bold 9.5px "Chakra Petch", monospace';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(sec.label, r - 23, 0.5);
            ctx.restore();
        });

        // Focos LED
        const ledCount = 16;
        const ledRingR = r + rimWidth * 0.52;
        for (let i = 0; i < ledCount; i++) {
            const a = (i / ledCount) * Math.PI * 2 - Math.PI / 2;
            const lx = cx + Math.cos(a) * ledRingR;
            const ly = cy + Math.sin(a) * ledRingR;
            const lit = isGlowing ? ((i + Math.floor(now / 120)) % 2 === 0) : ((i + wheelLedStep) % 2 === 0);
            const ledColor = (i % 2 === 0) ? '#ffe600' : '#00f5ff';

            ctx.save();
            ctx.beginPath();
            ctx.arc(lx, ly, lit ? 3.1 : 2.3, 0, Math.PI * 2);
            if (lit) {
                ctx.fillStyle = ledColor;
                ctx.shadowColor = ledColor;
                ctx.shadowBlur = 7;
            } else {
                ctx.fillStyle = '#2d1c47';
            }
            ctx.fill();
            ctx.strokeStyle = '#090114';
            ctx.lineWidth = 0.8;
            ctx.stroke();
            ctx.restore();
        }

        // Centro metalico
        const hubGrad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, 17);
        hubGrad.addColorStop(0, '#3e2766');
        hubGrad.addColorStop(1, '#090114');

        ctx.beginPath();
        ctx.arc(cx, cy, 16, 0, Math.PI * 2);
        ctx.fillStyle = hubGrad;
        ctx.fill();
        ctx.strokeStyle = '#ffe600';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#ffe600';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('67', cx, cy + 0.5);
    }

    function triggerWheelWinGlow(sectorIdx) {
        winningSectorIdx = sectorIdx;
        wheelGlowUntil = performance.now() + 2600;
        function animateGlow(now) {
            drawWheel(wheelAngle);
            if (now < wheelGlowUntil && !wheelSpinning) {
                requestAnimationFrame(animateGlow);
            } else if (!wheelSpinning) {
                winningSectorIdx = -1;
                drawWheel(wheelAngle);
            }
        }
        requestAnimationFrame(animateGlow);
    }

    // -------------------------------------------------------------------------
    // Navegacion / Enfoque de Minijuegos
    // -------------------------------------------------------------------------
    function focusMinigame(gameId) {
        if (!gameId) return;
        const clean = String(gameId).replace(/^[.#]/, '');
        const card =
            document.getElementById(`mg-card-${clean}`) ||
            document.querySelector(`.mg-card.${clean}`) ||
            document.querySelector(`.${clean}`) ||
            document.getElementById(clean);
        if (!card) return;

        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.remove('mg-highlight');
        void card.offsetWidth;
        card.classList.add('mg-highlight');

        clearTimeout(highlightTimer);
        highlightTimer = setTimeout(() => {
            card.classList.remove('mg-highlight');
        }, 1500);
    }

    function openGame(gameId) {
        activeGame = gameId || null;
        focusMinigame(gameId);
        if (cb.onOpen) cb.onOpen(activeGame);
    }

    function closeGame() {
        const prev = activeGame;
        activeGame = null;
        if (cb.onClose) cb.onClose(prev);
    }

    // -------------------------------------------------------------------------
    // Actualizacion de Cooldowns y Aguja en tick(dt)
    // -------------------------------------------------------------------------
    function updateCooldownUI() {
        const entries = [
            { id: 'slots', cdElId: 'slots-cd', btnId: 'spin-slots-btn', busy: slotSpinning },
            { id: 'pipes', cdElId: 'pipes-cd', btnId: 'fix-pipes-btn', busy: false },
            { id: 'raccoons', cdElId: 'raccoons-cd', btnId: 'start-raccoon-btn', busy: raccoonActive },
            { id: 'wheel', cdElId: 'wheel-cd', btnId: 'spin-wheel-btn', busy: wheelSpinning }
        ];

        for (let i = 0; i < entries.length; i++) {
            const e = entries[i];
            const rem = getCooldownRemaining(e.id);
            const cdEl = document.getElementById(e.cdElId);
            const btn = document.getElementById(e.btnId);

            if (cdEl) {
                if (e.busy) {
                    cdEl.textContent = 'EN CURSO';
                    cdEl.classList.remove('ready');
                } else if (rem > 0) {
                    cdEl.textContent = `ENFRIAMIENTO: ${rem}s`;
                    cdEl.classList.remove('ready');
                } else {
                    cdEl.textContent = 'LISTO';
                    cdEl.classList.add('ready');
                }
            }
            if (btn) {
                btn.disabled = e.busy || rem > 0;
            }
        }
    }

    function updatePipeNeedle(dt) {
        const safeDt = Math.min(0.1, Math.max(0.001, dt || 0.016));
        pipeNeedle += safeDt * 78 * pipeDir;
        if (pipeNeedle >= 96) { pipeNeedle = 96; pipeDir = -1; }
        if (pipeNeedle <= 0) { pipeNeedle = 0; pipeDir = 1; }
        const el = document.getElementById('pipe-needle');
        if (el) el.style.left = pipeNeedle + '%';
    }

    function tick(dt) {
        const safeDt = Math.min(0.1, Math.max(0.001, dt || 0.016));
        updatePipeNeedle(safeDt);
        updateCooldownUI();

        wheelLedAcc += safeDt;
        if (wheelLedAcc >= 0.38) {
            wheelLedAcc = 0;
            wheelLedStep = (wheelLedStep + 1) % 2;
            if (!wheelSpinning) {
                drawWheel(wheelAngle);
            }
        }
    }

    // -------------------------------------------------------------------------
    // Inicializacion
    // -------------------------------------------------------------------------
    function init(callbacks) {
        if (typeof callbacks === 'function') {
            cb.onToast = callbacks;
        } else if (callbacks && typeof callbacks === 'object') {
            cb.onToast = callbacks.onToast || callbacks.onWinToast || null;
            cb.onWin = callbacks.onWin || null;
            cb.onOpen = callbacks.onOpen || null;
            cb.onClose = callbacks.onClose || null;
        }

        // Inicializar iconos vectoriales en carretes y objetivo de mapache (cero emojis)
        const r1 = document.getElementById('reel-1');
        const r2 = document.getElementById('reel-2');
        const r3 = document.getElementById('reel-3');
        if (r1) renderSlotSymbol(r1, SLOT_SYMBOLS[0]);
        if (r2) renderSlotSymbol(r2, SLOT_SYMBOLS[1]);
        if (r3) renderSlotSymbol(r3, SLOT_SYMBOLS[0]);

        const racTarget = document.getElementById('raccoon-target');
        if (racTarget) {
            racTarget.innerHTML = getIconHtml('raccoon', 30, '#ffe600');
        }

        drawWheel(wheelAngle);
        updateCooldownUI();

        if (initialized) return;
        initialized = true;

        const spinBtn = document.getElementById('spin-slots-btn');
        if (spinBtn) {
            spinBtn.addEventListener('click', () => spinSlots());
        }

        document.querySelectorAll('.slot-bet-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                safeSfx('ui_open');
                document.querySelectorAll('.slot-bet-btn').forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                const betVal = parseInt(btn.dataset.bet, 10) || 50;
                if (window.HotelState && window.HotelState.runtime) {
                    window.HotelState.runtime.slotBet = betVal;
                }
                const st = ensureMinigameState();
                if (st) st.minigames.slotBet = betVal;
            });
        });

        const startRacBtn = document.getElementById('start-raccoon-btn');
        if (startRacBtn && racTarget) {
            startRacBtn.addEventListener('click', () => {
                safeSfx('ui_open');
                startRaccoonHunt();
            });
            racTarget.addEventListener('click', () => {
                if (!raccoonActive) return;
                safeSfx('coin_pickup');
                raccoonScore++;
                spawnRaccoonPopup(racTarget);
                racTarget.classList.add('hit');
                setTimeout(() => racTarget.classList.remove('hit'), 110);
                const scoreEl = document.getElementById('raccoon-score');
                if (scoreEl) scoreEl.textContent = `Atrapados: ${raccoonScore} mapaches (${raccoonTimeLeft}s)`;
                moveRaccoon();
            });
        }

        const pipeBtn = document.getElementById('fix-pipes-btn');
        if (pipeBtn) {
            pipeBtn.addEventListener('click', () => calibratePipes());
        }

        const wheelBtn = document.getElementById('spin-wheel-btn');
        if (wheelBtn) {
            wheelBtn.addEventListener('click', () => spinWheel());
        }
    }

    // -------------------------------------------------------------------------
    // 1. Tragamonedas Cosmica 67 (Cooldown 6s)
    // -------------------------------------------------------------------------
    function spinSlots() {
        const feedback = document.getElementById('slots-result');
        if (!canPlay('slots')) {
            safeSfx('error_buzz');
            const rem = getCooldownRemaining('slots');
            if (feedback && rem > 0) feedback.textContent = `Carretes enfriando (${rem}s)...`;
            return;
        }

        const st = ensureMinigameState();
        const bet = (window.HotelState && window.HotelState.runtime && window.HotelState.runtime.slotBet)
            || (st && st.minigames && st.minigames.slotBet)
            || 50;

        if (!window.HotelState || !window.HotelState.spendCoins(bet)) {
            safeSfx('error_buzz');
            if (feedback) feedback.textContent = `Necesitas ${formatNum(bet)} $ para girar.`;
            return;
        }

        activeGame = 'slots';
        safeSfx('buy_item');
        slotSpinning = true;

        const r1 = document.getElementById('reel-1');
        const r2 = document.getElementById('reel-2');
        const r3 = document.getElementById('reel-3');
        [r1, r2, r3].forEach((r) => {
            if (!r) return;
            r.classList.remove('win');
            r.classList.add('spinning');
        });
        if (feedback) feedback.textContent = 'Girando carretes cuanticos...';
        updateCooldownUI();

        let luck = window.HotelState && typeof window.HotelState.getLuckFactor === 'function'
            ? window.HotelState.getLuckFactor()
            : 1;
        if (st && st.skillsUnlocked && st.skillsUnlocked.sk_slot_magnet) luck *= 1.3;

        let a, b, c;
        const roll = Math.random();
        if (roll < 0.08 * luck) {
            a = SLOT_SYMBOLS[0]; // 6
            b = SLOT_SYMBOLS[1]; // 7
            c = SLOT_SYMBOLS[0]; // 6
        } else if (roll < 0.17 * luck) {
            const sym = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
            a = sym; b = sym; c = sym;
        } else {
            a = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
            b = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
            c = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)];
        }

        const stop1Tick = 9;
        const stop2Tick = 15;
        const stop3Tick = 21;
        let ticks = 0;

        const spinInt = setInterval(() => {
            ticks++;
            safeSfx('slot_spin');

            if (ticks < stop1Tick) {
                renderSlotSymbol(r1, SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]);
            } else if (ticks === stop1Tick) {
                renderSlotSymbol(r1, a);
                if (r1) r1.classList.remove('spinning');
                safeSfx('ui_open');
            }

            if (ticks < stop2Tick) {
                renderSlotSymbol(r2, SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]);
            } else if (ticks === stop2Tick) {
                renderSlotSymbol(r2, b);
                if (r2) r2.classList.remove('spinning');
                safeSfx('ui_open');
            }

            if (ticks < stop3Tick) {
                renderSlotSymbol(r3, SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)]);
            } else if (ticks === stop3Tick) {
                renderSlotSymbol(r3, c);
                if (r3) r3.classList.remove('spinning');
                safeSfx('ui_open');
                clearInterval(spinInt);
                slotSpinning = false;
                recordPlay('slots');
                resolveSlots(bet, a, b, c, r1, r2, r3, feedback);
                updateCooldownUI();
            }
        }, 62);
    }

    function resolveSlots(bet, a, b, c, r1, r2, r3, feedback) {
        const gps = window.HotelState && typeof window.HotelState.getTotalGPS === 'function'
            ? window.HotelState.getTotalGPS()
            : 0;
        const maxCap = Math.max(bet * 67, gps * 55 + 5000);

        if (a.id === '6' && b.id === '7' && c.id === '6') {
            const prize = Math.min(maxCap, Math.round(bet * 67));
            grantResource('coins', prize);
            grantResource('reputation', 6);
            recordWin();
            [r1, r2, r3].forEach((r) => r && r.classList.add('win'));
            safeSfx('milestone_fanfare');
            if (feedback) feedback.textContent = `JACKPOT 6-7-6! +${formatNum(prize)} $ y +6 REP`;
            notifyToast(`Jackpot 6-7-6! Ganaste ${formatNum(prize)} $ y +6 Reputacion`);
            if (cb.onWin) cb.onWin({ gameId: 'slots', prize, reputation: 6 });
        } else if (a.id === b.id && b.id === c.id) {
            const prize = Math.min(maxCap, Math.round(bet * 16));
            grantResource('coins', prize);
            grantResource('reputation', 2);
            recordWin();
            [r1, r2, r3].forEach((r) => r && r.classList.add('win'));
            safeSfx('win_jingle');
            if (feedback) feedback.textContent = `TRIPLE ${a.text}! +${formatNum(prize)} $ y +2 REP`;
            if (cb.onWin) cb.onWin({ gameId: 'slots', prize, reputation: 2 });
        } else if (a.id === '6' || b.id === '7' || c.id === '6') {
            const prize = Math.round(bet * 1.8);
            grantResource('coins', prize);
            safeSfx('coin_pickup');
            if (feedback) feedback.textContent = `Parcial 67! +${formatNum(prize)} $`;
        } else {
            safeSfx('error_buzz');
            if (feedback) feedback.textContent = 'Sin premio esta vez. Prueba en unos segundos.';
        }
    }

    // -------------------------------------------------------------------------
    // 2. Calibrador de Tuberias (Cooldown 18s)
    // -------------------------------------------------------------------------
    function calibratePipes() {
        const resEl = document.getElementById('pipe-result');
        const track = document.querySelector('.pipe-track');

        if (!canPlay('pipes')) {
            safeSfx('error_buzz');
            const rem = getCooldownRemaining('pipes');
            if (resEl) resEl.textContent = `Esperando presion de valvulas (${rem}s)...`;
            return;
        }

        activeGame = 'pipes';
        recordPlay('pipes');
        updateCooldownUI();

        if (pipeNeedle >= 60 && pipeNeedle <= 79) {
            const gps = window.HotelState && typeof window.HotelState.getTotalGPS === 'function'
                ? window.HotelState.getTotalGPS()
                : 0;
            const clickVal = window.HotelState && typeof window.HotelState.getClickYield === 'function'
                ? window.HotelState.getClickYield(false)
                : 5;
            const totalRooms = window.HotelState && typeof window.HotelState.getTotalRooms === 'function'
                ? window.HotelState.getTotalRooms()
                : 0;

            const coins = Math.round(Math.min(Math.max(120, gps * 18 + clickVal * 8), Math.max(3000, gps * 26)));
            const ecto = Math.min(25, Math.max(2, Math.floor(2 + totalRooms * 0.15)));

            grantResource('coins', coins);
            grantResource('ectoplasm', ecto);
            recordWin();
            safeSfx('win_jingle');
            if (track) {
                track.classList.add('hit');
                setTimeout(() => track.classList.remove('hit'), 450);
            }
            if (resEl) resEl.textContent = `PRESION PERFECTA! +${formatNum(coins)} $ y +${ecto} ECTO`;
            notifyToast(`Tuberias calibradas: +${formatNum(coins)} $ y +${ecto} Ectoplasma`);
            if (cb.onWin) cb.onWin({ gameId: 'pipes', coins, ectoplasm: ecto });
        } else {
            safeSfx('error_buzz');
            if (track) {
                track.classList.add('miss');
                setTimeout(() => track.classList.remove('miss'), 450);
            }
            if (resEl) resEl.textContent = 'Fuga de ectoplasma. Apunta a la zona verde (67%).';
        }
    }

    // -------------------------------------------------------------------------
    // 3. Caceria de Mapaches (Cooldown 45s)
    // -------------------------------------------------------------------------
    function spawnRaccoonPopup(target) {
        const arena = document.getElementById('raccoon-arena');
        if (!arena || !target) return;

        const popup = document.createElement('span');
        popup.textContent = '+1';
        popup.className = 'raccoon-hit-pop';
        const leftPx = parseFloat(target.style.left) || 12;
        const topPx = parseFloat(target.style.top) || 12;

        popup.style.position = 'absolute';
        popup.style.left = `${leftPx + 14}px`;
        popup.style.top = `${Math.max(4, topPx - 6)}px`;
        popup.style.color = '#39ff14';
        popup.style.fontWeight = 'bold';
        popup.style.fontSize = '15px';
        popup.style.fontFamily = "'Press Start 2P', monospace";
        popup.style.textShadow = '0 0 8px rgba(57, 255, 20, 0.9), 0 2px 0 #090114';
        popup.style.pointerEvents = 'none';
        popup.style.zIndex = '5';
        popup.style.transition = 'transform 0.42s ease-out, opacity 0.42s ease-out';
        popup.style.transform = 'translateY(0) scale(1)';
        popup.style.opacity = '1';

        arena.appendChild(popup);
        requestAnimationFrame(() => {
            popup.style.transform = 'translateY(-26px) scale(1.25)';
            popup.style.opacity = '0';
        });
        setTimeout(() => {
            if (popup.parentNode) popup.parentNode.removeChild(popup);
        }, 440);
    }

    function moveRaccoon() {
        const arena = document.getElementById('raccoon-arena');
        const target = document.getElementById('raccoon-target');
        if (!arena || !target) return;
        const maxX = Math.max(10, arena.clientWidth - 52);
        const maxY = Math.max(10, arena.clientHeight - 52);
        target.style.left = Math.floor(Math.random() * maxX) + 'px';
        target.style.top = Math.floor(Math.random() * maxY) + 'px';
    }

    function startRaccoonHunt() {
        if (!canPlay('raccoons')) {
            safeSfx('error_buzz');
            return;
        }
        clearInterval(raccoonMoveTimer);
        clearInterval(raccoonCountdownTimer);

        const target = document.getElementById('raccoon-target');
        const msg = document.getElementById('raccoon-msg');
        const scoreEl = document.getElementById('raccoon-score');

        activeGame = 'raccoons';
        raccoonActive = true;
        raccoonScore = 0;
        raccoonTimeLeft = 10;
        if (target) {
            target.innerHTML = getIconHtml('raccoon', 30, '#ffe600');
            target.classList.remove('hidden');
        }
        if (msg) msg.classList.add('hidden');
        if (scoreEl) scoreEl.textContent = 'Atrapados: 0 mapaches (10s)';
        updateCooldownUI();
        moveRaccoon();

        raccoonMoveTimer = setInterval(moveRaccoon, 740);
        raccoonCountdownTimer = setInterval(() => {
            raccoonTimeLeft--;
            if (raccoonTimeLeft > 0) {
                if (scoreEl) scoreEl.textContent = `Atrapados: ${raccoonScore} mapaches (${raccoonTimeLeft}s)`;
                return;
            }
            clearInterval(raccoonCountdownTimer);
            clearInterval(raccoonMoveTimer);
            raccoonActive = false;
            recordPlay('raccoons');

            if (target) target.classList.add('hidden');
            if (msg) msg.classList.remove('hidden');

            const gps = window.HotelState && typeof window.HotelState.getTotalGPS === 'function'
                ? window.HotelState.getTotalGPS()
                : 0;
            const clickVal = window.HotelState && typeof window.HotelState.getClickYield === 'function'
                ? window.HotelState.getClickYield(false)
                : 4;
            const cappedHits = Math.min(22, raccoonScore);
            const perHit = Math.max(35, Math.min(gps * 4 + clickVal * 2, gps * 6 + 260));
            const reward = Math.round(cappedHits * perHit);
            const rep = raccoonScore >= 5 ? Math.min(12, Math.floor(raccoonScore * 0.8)) : 0;

            if (reward > 0) {
                grantResource('coins', reward);
                if (rep > 0) grantResource('reputation', rep);
                if (raccoonScore >= 5) recordWin();
                safeSfx('win_jingle');
                notifyToast(`Caceria terminada: +${formatNum(reward)} $${rep > 0 ? ` y +${rep} REP` : ''}`);
                if (cb.onWin) cb.onWin({ gameId: 'raccoons', score: raccoonScore, coins: reward, reputation: rep });
            }
            if (scoreEl) scoreEl.textContent = `Final: ${raccoonScore} mapaches`;
            if (msg) msg.textContent = `Atrapaste ${raccoonScore} mapaches. Premio: +${formatNum(reward)} $`;
            updateCooldownUI();
        }, 1000);
    }

    // -------------------------------------------------------------------------
    // 4. Ruleta de Don Sesenta y Siete (Cooldown 60s + Ticks Reales por Sector)
    // -------------------------------------------------------------------------
    function spinWheel() {
        const resEl = document.getElementById('wheel-result');
        if (!canPlay('wheel')) {
            safeSfx('error_buzz');
            const rem = getCooldownRemaining('wheel');
            if (resEl && rem > 0) resEl.textContent = `La ruleta recarga energia (${rem}s)...`;
            return;
        }

        const cost = 500;
        if (!window.HotelState || !window.HotelState.spendCoins(cost)) {
            safeSfx('error_buzz');
            if (resEl) resEl.textContent = 'Necesitas 500 $ para girar la ruleta.';
            return;
        }

        activeGame = 'wheel';
        wheelSpinning = true;
        winningSectorIdx = -1;
        wheelGlowUntil = 0;
        if (resEl) resEl.textContent = 'Girando la rueda interdimensional...';
        safeSfx('buy_item');
        updateCooldownUI();

        const startAngle = wheelAngle;
        const extraSpins = Math.PI * 2 * (4.2 + Math.random() * 2.6);
        const targetAngle = startAngle + extraSpins;
        const duration = 1850;
        const startTs = performance.now();
        let lastSector = getPointerSectorIndex(wheelAngle);

        function animate(now) {
            const t = Math.min(1, (now - startTs) / duration);
            const eased = 1 - Math.pow(1 - t, 3.2);
            wheelAngle = startAngle + (targetAngle - startAngle) * eased;
            wheelLedStep = Math.floor(now / 90) % 2;

            // Tick mecanico real al cruzar cada sector
            const curSector = getPointerSectorIndex(wheelAngle);
            if (curSector !== lastSector) {
                lastSector = curSector;
                safeSfx('slot_spin', { pitch: 0.9 + (1 - t) * 0.45 });
            }

            drawWheel(wheelAngle);

            if (t < 1) {
                requestAnimationFrame(animate);
            } else {
                wheelSpinning = false;
                recordPlay('wheel');
                resolveWheelOutcome(resEl);
                updateCooldownUI();
            }
        }
        requestAnimationFrame(animate);
    }

    function resolveWheelOutcome(resEl) {
        const sectorIdx = getPointerSectorIndex(wheelAngle);
        const sector = WHEEL_SECTORS[sectorIdx];

        triggerWheelWinGlow(sectorIdx);

        const gps = window.HotelState && typeof window.HotelState.getTotalGPS === 'function'
            ? window.HotelState.getTotalGPS()
            : 0;
        const totalRooms = window.HotelState && typeof window.HotelState.getTotalRooms === 'function'
            ? window.HotelState.getTotalRooms()
            : 0;

        if (sector.type === 'jackpot') {
            const prize = Math.round(Math.max(2500, Math.min(gps * 45 + 2500, gps * 60 + 5000)));
            grantResource('coins', prize);
            grantResource('reputation', 8);
            grantResource('ectoplasm', 5);
            recordWin();
            safeSfx('milestone_fanfare');
            if (resEl) resEl.textContent = `PREMIO MAYOR 67! +${formatNum(prize)} $, +8 REP, +5 ECTO`;
            notifyToast(`Ruleta 67! +${formatNum(prize)} $ y bonos cosmicos`);
            if (cb.onWin) cb.onWin({ gameId: 'wheel', type: 'jackpot', coins: prize });
        } else if (sector.type === 'bonus') {
            const prize = Math.round(Math.max(900, Math.min(gps * 18 + 900, gps * 24 + 2200)));
            grantResource('coins', prize);
            recordWin();
            safeSfx('win_jingle');
            if (resEl) resEl.textContent = `Bono de Gerencia! +${formatNum(prize)} $`;
            if (cb.onWin) cb.onWin({ gameId: 'wheel', type: 'bonus', coins: prize });
        } else if (sector.type === 'ecto') {
            const ecto = Math.min(30, Math.max(5, Math.floor(5 + totalRooms * 0.25)));
            const prize = Math.round(Math.max(400, gps * 8));
            grantResource('coins', prize);
            grantResource('ectoplasm', ecto);
            recordWin();
            safeSfx('win_jingle');
            if (resEl) resEl.textContent = `Cosecha Espectral! +${ecto} ECTO y +${formatNum(prize)} $`;
            if (cb.onWin) cb.onWin({ gameId: 'wheel', type: 'ecto', ectoplasm: ecto, coins: prize });
        } else if (sector.type === 'frenzy') {
            if (window.HotelState && typeof window.HotelState.triggerFrenzyBoost === 'function') {
                window.HotelState.triggerFrenzyBoost(6.7);
            } else if (window.HotelState && window.HotelState.runtime) {
                window.HotelState.runtime.isFrenzy = true;
                window.HotelState.runtime.frenzyEndTs = Date.now() + 6700;
            }
            recordWin();
            safeSfx('frenzy_start');
            if (resEl) resEl.textContent = 'Activaste FRENESI 67 gratis por 6.7s!';
            notifyToast('La Ruleta activo el modo FRENESI 67!');
            if (cb.onWin) cb.onWin({ gameId: 'wheel', type: 'frenzy' });
        } else {
            safeSfx('error_buzz');
            if (resEl) resEl.textContent = 'Un mapache se llevo tu ficha. Intenta mas tarde.';
        }
    }

    function getState() {
        return {
            activeGame,
            slotSpinning,
            wheelSpinning,
            raccoonActive,
            cooldowns: {
                slots: getCooldownRemaining('slots'),
                pipes: getCooldownRemaining('pipes'),
                raccoons: getCooldownRemaining('raccoons'),
                wheel: getCooldownRemaining('wheel')
            }
        };
    }

    return {
        init,
        tick,
        updatePipeNeedle,
        openGame,
        closeGame,
        focusMinigame,
        getCooldownRemaining,
        canPlay,
        getState
    };
})();
