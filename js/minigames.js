// Minijuegos Interactivos de Hotel 67 (Tragamonedas, Mapaches, Tuberías, Ruleta Canvas)
window.HotelMinigames = (function () {
    let slotSpinning = false;
    let wheelSpinning = false;
    let wheelAngle = 0;
    let wheelLedStep = 0;
    let wheelLedTimer = null;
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
    let pipeCooldownUntil = 0;

    const WHEEL_SECTORS = [
        { label: '🌟 x67', color: '#ffe600', text: '#16002b', type: 'jackpot' },
        { label: '🦝 Nada', color: '#240046', text: '#c3b5d9', type: 'miss' },
        { label: '💰 Bono', color: '#39ff14', text: '#081c08', type: 'bonus' },
        { label: '🔥 Frenesí', color: '#ff006e', text: '#ffffff', type: 'frenzy' },
        { label: '💎 Bono+', color: '#00f5ff', text: '#090114', type: 'bonus' },
        { label: '🦝 Nada', color: '#3c096c', text: '#c3b5d9', type: 'miss' },
        { label: '🔥 Frenesí', color: '#ff7b00', text: '#16002b', type: 'frenzy' },
        { label: '💰 Bono', color: '#9d4edd', text: '#ffffff', type: 'bonus' }
    ];

    function safeAudio(methodName) {
        if (window.AudioSys && typeof window.AudioSys[methodName] === 'function') {
            window.AudioSys[methodName]();
        }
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

        // Aro metálico biselado exterior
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

        // Bisel interior oscuro para profundidad
        ctx.beginPath();
        ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
        ctx.fillStyle = '#120624';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Sectores de la ruleta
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

            // Brillo animado sobre el sector ganador al detenerse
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
            ctx.fillStyle = sec.text;
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(sec.label, r - 8, 0);
            ctx.restore();
        });

        // Focos LED parpadeantes alrededor del aro metálico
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

        // Centro metálico biselado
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

    function startWheelLedLoop() {
        if (wheelLedTimer) return;
        wheelLedTimer = setInterval(() => {
            wheelLedStep = (wheelLedStep + 1) % 2;
            if (!wheelSpinning) {
                drawWheel(wheelAngle);
            }
        }, 380);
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

    function focusMinigame(sectionClass) {
        if (!sectionClass) return;
        const clean = String(sectionClass).replace(/^[.#]/, '');
        const card =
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

    function init(onWinToast) {
        drawWheel(wheelAngle);
        startWheelLedLoop();

        const spinBtn = document.getElementById('spin-slots-btn');
        if (spinBtn) {
            spinBtn.addEventListener('click', () => spinSlots(onWinToast));
        }

        document.querySelectorAll('.slot-bet-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                safeAudio('playMenuClick');
                document.querySelectorAll('.slot-bet-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                window.HotelState.runtime.slotBet = parseInt(btn.dataset.bet, 10);
            });
        });

        const startRacBtn = document.getElementById('start-raccoon-btn');
        const racTarget = document.getElementById('raccoon-target');
        if (startRacBtn && racTarget) {
            startRacBtn.addEventListener('click', () => {
                safeAudio('playMenuClick');
                startRaccoonHunt(onWinToast);
            });
            racTarget.addEventListener('click', () => {
                if (!raccoonActive) return;
                safeAudio('playCoin');
                raccoonScore++;
                spawnRaccoonPopup(racTarget);
                racTarget.classList.add('hit');
                setTimeout(() => racTarget.classList.remove('hit'), 110);
                document.getElementById('raccoon-score').textContent = `Atrapados: ${raccoonScore} mapaches (${raccoonTimeLeft}s)`;
                moveRaccoon();
            });
        }

        const pipeBtn = document.getElementById('fix-pipes-btn');
        if (pipeBtn) {
            pipeBtn.addEventListener('click', () => calibratePipes(onWinToast));
        }

        const wheelBtn = document.getElementById('spin-wheel-btn');
        if (wheelBtn) {
            wheelBtn.addEventListener('click', () => spinWheel(onWinToast));
        }
    }

    function spinSlots(onWinToast) {
        if (slotSpinning) return;
        const bet = window.HotelState.runtime.slotBet;
        const feedback = document.getElementById('slots-result');

        if (!window.HotelState.spendCoins(bet)) {
            safeAudio('playError');
            feedback.textContent = `Necesitas ${window.HotelState.formatNumber(bet)} $ para girar.`;
            return;
        }

        safeAudio('playBuy');
        slotSpinning = true;
        const symbols = ['6', '7', '💎', '🦝', '👻', '🌀'];
        const r1 = document.getElementById('reel-1');
        const r2 = document.getElementById('reel-2');
        const r3 = document.getElementById('reel-3');
        [r1, r2, r3].forEach(r => {
            r.classList.remove('win');
            r.classList.add('spinning');
        });
        feedback.textContent = 'Girando carretes cuánticos...';

        // Calcular resultado final para paradas escalonadas (carrete 1 -> 2 -> 3)
        const state = window.HotelState.getState();
        let luck = window.HotelState.getLuckFactor();
        if (state.skillsUnlocked.sk_slot_magnet) luck *= 1.3;

        let a, b, c;
        const roll = Math.random();
        if (roll < 0.08 * luck) {
            a = '6'; b = '7'; c = '6';
        } else if (roll < 0.16 * luck) {
            const sym = symbols[Math.floor(Math.random() * symbols.length)];
            a = sym; b = sym; c = sym;
        } else {
            a = symbols[Math.floor(Math.random() * symbols.length)];
            b = symbols[Math.floor(Math.random() * symbols.length)];
            c = symbols[Math.floor(Math.random() * symbols.length)];
        }

        const stop1Tick = 9;
        const stop2Tick = 15;
        const stop3Tick = 21;
        let ticks = 0;

        const spinInt = setInterval(() => {
            ticks++;
            safeAudio('playSpin');

            if (ticks < stop1Tick) {
                r1.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            } else if (ticks === stop1Tick) {
                r1.textContent = a;
                r1.classList.remove('spinning');
                safeAudio('playMenuClick');
            }

            if (ticks < stop2Tick) {
                r2.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            } else if (ticks === stop2Tick) {
                r2.textContent = b;
                r2.classList.remove('spinning');
                safeAudio('playMenuClick');
            }

            if (ticks < stop3Tick) {
                r3.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            } else if (ticks === stop3Tick) {
                r3.textContent = c;
                r3.classList.remove('spinning');
                safeAudio('playMenuClick');
                clearInterval(spinInt);
                slotSpinning = false;
                resolveSlots(bet, a, b, c, r1, r2, r3, feedback, onWinToast);
            }
        }, 62);
    }

    function resolveSlots(bet, a, b, c, r1, r2, r3, feedback, onWinToast) {
        const state = window.HotelState.getState();

        r1.textContent = a;
        r2.textContent = b;
        r3.textContent = c;

        if (a === '6' && b === '7' && c === '6') {
            const prize = bet * 67;
            window.HotelState.addCoins(prize);
            state.minigameWins++;
            [r1, r2, r3].forEach(r => r.classList.add('win'));
            safeAudio('playWin');
            feedback.textContent = `🎉 ¡JACKPOT 6-7-6! +${window.HotelState.formatNumber(prize)} $`;
            onWinToast(`🎰 ¡Jackpot 6-7-6! Ganaste ${window.HotelState.formatNumber(prize)} $`);
        } else if (a === b && b === c) {
            const prize = bet * 20;
            window.HotelState.addCoins(prize);
            state.minigameWins++;
            [r1, r2, r3].forEach(r => r.classList.add('win'));
            safeAudio('playWin');
            feedback.textContent = `✨ ¡Triple ${a}! +${window.HotelState.formatNumber(prize)} $`;
        } else if (a === '6' || b === '7' || c === '6') {
            const prize = bet * 2;
            window.HotelState.addCoins(prize);
            safeAudio('playCoin');
            feedback.textContent = `👍 ¡Parcial 67! +${window.HotelState.formatNumber(prize)} $`;
        } else {
            feedback.textContent = 'Sin premio esta vez. ¡Prueba de nuevo!';
        }
    }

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

    function startRaccoonHunt(onWinToast) {
        if (raccoonActive) return;
        clearInterval(raccoonMoveTimer);
        clearInterval(raccoonCountdownTimer);

        const target = document.getElementById('raccoon-target');
        const msg = document.getElementById('raccoon-msg');
        const scoreEl = document.getElementById('raccoon-score');
        const btn = document.getElementById('start-raccoon-btn');

        raccoonActive = true;
        raccoonScore = 0;
        raccoonTimeLeft = 10;
        btn.disabled = true;
        msg.classList.add('hidden');
        target.classList.remove('hidden');
        scoreEl.textContent = `Atrapados: 0 mapaches (10s)`;
        moveRaccoon();

        raccoonMoveTimer = setInterval(moveRaccoon, 750);
        raccoonCountdownTimer = setInterval(() => {
            raccoonTimeLeft--;
            if (raccoonTimeLeft > 0) {
                scoreEl.textContent = `Atrapados: ${raccoonScore} mapaches (${raccoonTimeLeft}s)`;
                return;
            }
            clearInterval(raccoonCountdownTimer);
            clearInterval(raccoonMoveTimer);
            raccoonActive = false;
            target.classList.add('hidden');
            msg.classList.remove('hidden');
            btn.disabled = false;

            const reward = raccoonScore * (window.HotelState.getTotalGPS() * 12 + 45);
            if (reward > 0) {
                window.HotelState.addCoins(reward);
                if (raccoonScore >= 5) window.HotelState.getState().minigameWins++;
                safeAudio('playWin');
                onWinToast(`🦝 Cacería terminada: +${window.HotelState.formatNumber(reward)} $`);
            }
            scoreEl.textContent = `Final: ${raccoonScore} mapaches`;
            msg.textContent = `Atrapaste ${raccoonScore} mapaches. Premio: +${window.HotelState.formatNumber(reward)} $`;
        }, 1000);
    }

    function updatePipeNeedle(dt) {
        pipeNeedle += dt * 78 * pipeDir;
        if (pipeNeedle >= 96) { pipeNeedle = 96; pipeDir = -1; }
        if (pipeNeedle <= 0) { pipeNeedle = 0; pipeDir = 1; }
        const el = document.getElementById('pipe-needle');
        if (el) el.style.left = pipeNeedle + '%';
    }

    function calibratePipes(onWinToast) {
        const now = Date.now();
        const resEl = document.getElementById('pipe-result');
        const track = document.querySelector('.pipe-track');
        if (now < pipeCooldownUntil) {
            safeAudio('playMenuClick');
            resEl.textContent = 'Esperando presión de válvulas...';
            return;
        }
        pipeCooldownUntil = now + 2000;

        if (pipeNeedle >= 60 && pipeNeedle <= 79) {
            const reward = window.HotelState.getTotalGPS() * 25 + 120;
            window.HotelState.addCoins(reward);
            window.HotelState.getState().minigameWins++;
            safeAudio('playWin');
            if (track) {
                track.classList.add('hit');
                setTimeout(() => track.classList.remove('hit'), 450);
            }
            resEl.textContent = `🎯 ¡Presión perfecta! +${window.HotelState.formatNumber(reward)} $`;
            onWinToast(`🔧 Tuberías calibradas: +${window.HotelState.formatNumber(reward)} $`);
        } else {
            safeAudio('playError');
            if (track) {
                track.classList.add('miss');
                setTimeout(() => track.classList.remove('miss'), 450);
            }
            resEl.textContent = '💨 Fuga de ectoplasma. Apunta a la zona verde (67%).';
        }
    }

    function spinWheel(onWinToast) {
        if (wheelSpinning) return;
        const cost = 500;
        const resEl = document.getElementById('wheel-result');
        if (!window.HotelState.spendCoins(cost)) {
            safeAudio('playError');
            resEl.textContent = 'Necesitas 500 $ para girar la ruleta.';
            return;
        }

        wheelSpinning = true;
        winningSectorIdx = -1;
        wheelGlowUntil = 0;
        resEl.textContent = 'Girando la rueda interdimensional...';
        safeAudio('playBuy');
        safeAudio('playSpin');

        const startAngle = wheelAngle;
        const extraSpins = Math.PI * 2 * (4 + Math.random() * 2.5);
        const targetAngle = startAngle + extraSpins;
        const duration = 1200;
        const startTs = performance.now();

        function animate(now) {
            const t = Math.min(1, (now - startTs) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            wheelAngle = startAngle + (targetAngle - startAngle) * eased;
            wheelLedStep = Math.floor(now / 90) % 2;
            drawWheel(wheelAngle);

            if (t < 1) {
                requestAnimationFrame(animate);
            } else {
                wheelSpinning = false;
                resolveWheelOutcome(resEl, onWinToast);
            }
        }
        requestAnimationFrame(animate);
    }

    function resolveWheelOutcome(resEl, onWinToast) {
        // El puntero está arriba (-PI/2)
        const slice = (Math.PI * 2) / WHEEL_SECTORS.length;
        const pointerAngle = -Math.PI / 2;
        const normalized = ((pointerAngle - wheelAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const sectorIdx = Math.floor(normalized / slice) % WHEEL_SECTORS.length;
        const sector = WHEEL_SECTORS[sectorIdx];

        triggerWheelWinGlow(sectorIdx);

        if (sector.type === 'jackpot') {
            const prize = Math.max(5000, window.HotelState.getTotalGPS() * 67);
            window.HotelState.addCoins(prize);
            window.HotelState.getState().minigameWins++;
            safeAudio('playCrit');
            resEl.textContent = `🌟 ¡PREMIO MAYOR 67! +${window.HotelState.formatNumber(prize)} $`;
            onWinToast(`🎡 ¡Ruleta 67! +${window.HotelState.formatNumber(prize)} $`);
        } else if (sector.type === 'bonus') {
            const prize = Math.max(1200, window.HotelState.getTotalGPS() * 20);
            window.HotelState.addCoins(prize);
            safeAudio('playWin');
            resEl.textContent = `💰 ¡Bono de Gerencia! +${window.HotelState.formatNumber(prize)} $`;
        } else if (sector.type === 'frenzy') {
            window.HotelState.runtime.isFrenzy = true;
            window.HotelState.runtime.frenzyEndTs = Date.now() + 6700;
            safeAudio('playCrit');
            resEl.textContent = '🔥 ¡Activaste FRENESÍ x67 gratis por 6.7s!';
            onWinToast('🔥 ¡La Ruleta activó el modo FRENESÍ x67!');
        } else {
            safeAudio('playError');
            resEl.textContent = '🦝 Un mapache se llevó tu ficha. ¡Intenta otra vez!';
        }
    }

    return { init, updatePipeNeedle, focusMinigame };
})();
