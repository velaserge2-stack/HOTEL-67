// Minijuegos Interactivos de Hotel 67 (Tragamonedas, Mapaches, Tuberías, Ruleta)
window.HotelMinigames = (function () {
    let slotSpinning = false;
    let wheelSpinning = false;
    let wheelRotation = 0;

    let raccoonActive = false;
    let raccoonScore = 0;
    let raccoonMoveTimer = null;
    let raccoonEndTimer = null;

    let pipeNeedle = 0;
    let pipeDir = 1;
    let pipeCooldownUntil = 0;

    function init(onWinToast) {
        const spinBtn = document.getElementById('spin-slots-btn');
        if (spinBtn) {
            spinBtn.addEventListener('click', () => spinSlots(onWinToast));
        }

        document.querySelectorAll('.slot-bet-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.slot-bet-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                window.HotelState.runtime.slotBet = parseInt(btn.dataset.bet, 10);
            });
        });

        const startRacBtn = document.getElementById('start-raccoon-btn');
        const racTarget = document.getElementById('raccoon-target');
        if (startRacBtn && racTarget) {
            startRacBtn.addEventListener('click', () => startRaccoonHunt(onWinToast));
            racTarget.addEventListener('click', () => {
                if (!raccoonActive) return;
                window.AudioSys.playCoin();
                raccoonScore++;
                document.getElementById('raccoon-score').textContent = `Atrapados: ${raccoonScore} mapaches`;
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
            window.AudioSys.playError();
            feedback.textContent = `Necesitas ${window.HotelState.formatNumber(bet)} $ para girar.`;
            return;
        }

        slotSpinning = true;
        const symbols = ['6', '7', '💎', '🦝', '👻', '🌀'];
        const r1 = document.getElementById('reel-1');
        const r2 = document.getElementById('reel-2');
        const r3 = document.getElementById('reel-3');
        feedback.textContent = 'Girando carretes cuánticos...';

        let ticks = 0;
        const spinInt = setInterval(() => {
            window.AudioSys.playSpin();
            r1.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            r2.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            r3.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            ticks++;
            if (ticks >= 12) {
                clearInterval(spinInt);
                slotSpinning = false;
                resolveSlots(bet, r1, r2, r3, feedback, onWinToast);
            }
        }, 65);
    }

    function resolveSlots(bet, r1, r2, r3, feedback, onWinToast) {
        const symbols = ['6', '7', '💎', '🦝', '👻', '🌀'];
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

        r1.textContent = a;
        r2.textContent = b;
        r3.textContent = c;

        if (a === '6' && b === '7' && c === '6') {
            const prize = bet * 67;
            window.HotelState.addCoins(prize);
            state.minigameWins++;
            window.AudioSys.playWin();
            feedback.textContent = `🎉 ¡JACKPOT 6-7-6! +${window.HotelState.formatNumber(prize)} $`;
            onWinToast(`🎰 ¡Jackpot 6-7-6! Ganaste ${window.HotelState.formatNumber(prize)} $`);
        } else if (a === b && b === c) {
            const prize = bet * 20;
            window.HotelState.addCoins(prize);
            state.minigameWins++;
            window.AudioSys.playWin();
            feedback.textContent = `✨ ¡Triple ${a}! +${window.HotelState.formatNumber(prize)} $`;
        } else if (a === '6' || b === '7' || c === '6') {
            const prize = bet * 2;
            window.HotelState.addCoins(prize);
            window.AudioSys.playCoin();
            feedback.textContent = `👍 ¡Parcial 67! +${window.HotelState.formatNumber(prize)} $`;
        } else {
            feedback.textContent = 'Sin premio esta vez. ¡Prueba de nuevo!';
        }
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
        clearTimeout(raccoonEndTimer);

        const target = document.getElementById('raccoon-target');
        const msg = document.getElementById('raccoon-msg');
        const scoreEl = document.getElementById('raccoon-score');
        const btn = document.getElementById('start-raccoon-btn');

        raccoonActive = true;
        raccoonScore = 0;
        btn.disabled = true;
        msg.classList.add('hidden');
        target.classList.remove('hidden');
        scoreEl.textContent = 'Atrapados: 0 mapaches (10s)';
        moveRaccoon();

        raccoonMoveTimer = setInterval(moveRaccoon, 750);
        raccoonEndTimer = setTimeout(() => {
            raccoonActive = false;
            clearInterval(raccoonMoveTimer);
            target.classList.add('hidden');
            msg.classList.remove('hidden');
            btn.disabled = false;

            const reward = raccoonScore * (window.HotelState.getTotalGPS() * 12 + 45);
            if (reward > 0) {
                window.HotelState.addCoins(reward);
                if (raccoonScore >= 5) window.HotelState.getState().minigameWins++;
                window.AudioSys.playWin();
                onWinToast(`🦝 Cacería terminada: +${window.HotelState.formatNumber(reward)} $`);
            }
            msg.textContent = `Atrapaste ${raccoonScore} mapaches. Premio: +${window.HotelState.formatNumber(reward)} $`;
        }, 10000);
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
        if (now < pipeCooldownUntil) {
            resEl.textContent = 'Esperando presión de válvulas...';
            return;
        }
        pipeCooldownUntil = now + 2000;

        if (pipeNeedle >= 60 && pipeNeedle <= 79) {
            const reward = window.HotelState.getTotalGPS() * 25 + 120;
            window.HotelState.addCoins(reward);
            window.HotelState.getState().minigameWins++;
            window.AudioSys.playWin();
            resEl.textContent = `🎯 ¡Presión perfecta! +${window.HotelState.formatNumber(reward)} $`;
            onWinToast(`🔧 Tuberías calibradas: +${window.HotelState.formatNumber(reward)} $`);
        } else {
            window.AudioSys.playError();
            resEl.textContent = '💨 Fuga de ectoplasma. Apunta a la zona verde (67%).';
        }
    }

    function spinWheel(onWinToast) {
        if (wheelSpinning) return;
        const cost = 500;
        const resEl = document.getElementById('wheel-result');
        if (!window.HotelState.spendCoins(cost)) {
            window.AudioSys.playError();
            resEl.textContent = 'Necesitas 500 $ para girar la ruleta.';
            return;
        }

        wheelSpinning = true;
        const icon = document.getElementById('wheel-display');
        wheelRotation += 720 + Math.floor(Math.random() * 360);
        if (icon) icon.style.transform = `rotate(${wheelRotation}deg)`;
        window.AudioSys.playSpin();
        resEl.textContent = 'Girando la rueda interdimensional...';

        setTimeout(() => {
            wheelSpinning = false;
            const luck = window.HotelState.getLuckFactor();
            const roll = Math.random();
            if (roll < 0.14 * luck) {
                const prize = Math.max(5000, window.HotelState.getTotalGPS() * 67);
                window.HotelState.addCoins(prize);
                window.HotelState.getState().minigameWins++;
                window.AudioSys.playCrit();
                resEl.textContent = `🌟 ¡PREMIO MAYOR 67! +${window.HotelState.formatNumber(prize)} $`;
                onWinToast(`🎡 ¡Ruleta 67! +${window.HotelState.formatNumber(prize)} $`);
            } else if (roll < 0.45 * luck) {
                const prize = Math.max(1200, window.HotelState.getTotalGPS() * 20);
                window.HotelState.addCoins(prize);
                window.AudioSys.playWin();
                resEl.textContent = `💰 ¡Bono de Gerencia! +${window.HotelState.formatNumber(prize)} $`;
            } else if (roll < 0.72) {
                window.HotelState.runtime.isFrenzy = true;
                window.HotelState.runtime.frenzyEndTs = Date.now() + 6700;
                window.AudioSys.playCrit();
                resEl.textContent = '🔥 ¡Activaste FRENESÍ x67 gratis por 6.7s!';
                onWinToast('🔥 ¡La Ruleta activó el modo FRENESÍ x67!');
            } else {
                window.AudioSys.playError();
                resEl.textContent = '🦝 Un mapache se llevó tu ficha. ¡Intenta otra vez!';
            }
        }, 650);
    }

    return { init, updatePipeNeedle };
})();
