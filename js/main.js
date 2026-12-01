// Controlador Principal de UI, Eventos Narrativos y Bucle de Juego
(function () {
    let randomEventCooldown = 40;
    let pendingNarrativeEvent = null;
    let activeModalOpen = false;
    let startScreenOpen = true;
    let pendingConfirmAction = null;

    const NARRATIVE_EVENTS = [
        {
            title: '🦝 ¡Invasión del Clan Mapache Lava-Tazas!',
            text: 'El General Mapache y su escuadrón tomaron el bar de plomería y exigen cócteles de lima o morderán los cables del elevador.',
            opt1: 'Servir Cócteles (-15% monedas, +Frenesí)',
            opt2: 'Contratarlos (+20s de GPS)',
            run1: () => {
                const s = window.HotelState.getState();
                s.coins *= 0.85;
                window.HotelState.runtime.isFrenzy = true;
                window.HotelState.runtime.frenzyEndTs = Date.now() + 6700;
                showToast('🔥 ¡Los mapaches aplauden! Frenesí x67 activado.');
            },
            run2: () => {
                const gain = window.HotelState.getTotalGPS() * 20 + 150;
                window.HotelState.addCoins(gain);
                showToast(`🦝 ¡Mapaches trabajando! +${window.HotelState.formatNumber(gain)} $`);
            }
        },
        {
            title: '👻 ¡Boda Fantasmal en el Piso 67!',
            text: 'La Novia Fantasma decidió celebrar su aniversario en el vestíbulo y los invitados etéreos dejan propinas ectoplásmicas.',
            opt1: 'Regalar Champaña Neón (+30s de GPS)',
            opt2: 'Tocar Vals en la Campana (+67 clics gratis)',
            run1: () => {
                const gain = window.HotelState.getTotalGPS() * 30 + 250;
                window.HotelState.addCoins(gain);
                showToast(`👻 ¡Propinas fantasmales! +${window.HotelState.formatNumber(gain)} $`);
            },
            run2: () => {
                const gain = window.HotelState.getClickYield(false).value * 67;
                window.HotelState.addCoins(gain);
                showToast(`🔔 ¡67 campanadas de vals! +${window.HotelState.formatNumber(gain)} $`);
            }
        },
        {
            title: '🛸 ¡Inspección Sorpresa de Andrómeda!',
            text: 'El Embajador Zorgon evalúa la calidad poligonal del Hotel 67 con un escáner de 32 bits.',
            opt1: 'Mostrar Habitación 67 (+25s de GPS)',
            opt2: 'Activar Luces Neón (+Frenesí 6.7s)',
            run1: () => {
                const gain = window.HotelState.getTotalGPS() * 25 + 300;
                window.HotelState.addCoins(gain);
                showToast(`👽 ¡Calificación 67/10! +${window.HotelState.formatNumber(gain)} $`);
            },
            run2: () => {
                window.HotelState.runtime.isFrenzy = true;
                window.HotelState.runtime.frenzyEndTs = Date.now() + 6700;
                showToast('🛸 ¡Zorgon ama el neón! Frenesí x67 activado.');
            }
        }
    ];

    function showToast(message) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const t = document.createElement('div');
        t.className = 'toast';
        t.textContent = message;
        container.appendChild(t);
        setTimeout(() => t.remove(), 3400);
    }

    function spawnFloatingText(x, y, text, color) {
        const el = document.createElement('div');
        el.className = 'floating-text';
        el.textContent = text;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.color = color || '#00f5ff';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 820);
    }

    function openConfirmModal(title, text, onConfirm) {
        activeModalOpen = true;
        pendingConfirmAction = onConfirm;
        document.getElementById('confirm-title').textContent = title;
        document.getElementById('confirm-text').textContent = text;
        document.getElementById('confirm-modal').classList.remove('hidden');
    }

    function closeConfirmModal() {
        activeModalOpen = false;
        pendingConfirmAction = null;
        document.getElementById('confirm-modal').classList.add('hidden');
    }

    function queueNarrativeEvent() {
        if (pendingNarrativeEvent || activeModalOpen) return;
        pendingNarrativeEvent = NARRATIVE_EVENTS[Math.floor(Math.random() * NARRATIVE_EVENTS.length)];
        const alertBtn = document.getElementById('event-alert-btn');
        if (alertBtn) {
            alertBtn.classList.remove('hidden');
        }
        window.AudioSys.playCoin();
        showToast('📩 ¡Hay un evento esperando en recepción!');
    }

    function openNarrativeEvent() {
        if (activeModalOpen) return;
        const ev = pendingNarrativeEvent || NARRATIVE_EVENTS[Math.floor(Math.random() * NARRATIVE_EVENTS.length)];
        pendingNarrativeEvent = null;
        const alertBtn = document.getElementById('event-alert-btn');
        if (alertBtn) alertBtn.classList.add('hidden');

        activeModalOpen = true;
        document.getElementById('narrative-title').textContent = ev.title;
        document.getElementById('narrative-text').textContent = ev.text;

        const btn1 = document.getElementById('narrative-opt-1');
        const btn2 = document.getElementById('narrative-opt-2');
        btn1.textContent = ev.opt1;
        btn2.textContent = ev.opt2;

        btn1.onclick = () => {
            window.AudioSys.playWin();
            ev.run1();
            document.getElementById('narrative-modal').classList.add('hidden');
            activeModalOpen = false;
            refreshDynamicUI();
        };
        btn2.onclick = () => {
            window.AudioSys.playWin();
            ev.run2();
            document.getElementById('narrative-modal').classList.add('hidden');
            activeModalOpen = false;
            refreshDynamicUI();
        };

        document.getElementById('narrative-modal').classList.remove('hidden');
    }

    function buildStaticLists() {
        // Habitaciones (construcción única del DOM para clics siempre fluidos)
        const bList = document.getElementById('buildings-list');
        bList.innerHTML = '';
        window.HotelState.BUILDINGS_DEF.forEach((b) => {
            const card = document.createElement('div');
            card.className = 'item-card';
            card.innerHTML = `
                <div class="item-info">
                    <h3>${b.icon} ${b.name} <span id="b-count-${b.id}" style="color:var(--neon-cyan);">(0)</span></h3>
                    <div class="item-desc">${b.desc}</div>
                    <div class="item-stat" id="b-gps-${b.id}">+0.0 $/s</div>
                </div>
                <button class="buy-btn" id="b-btn-${b.id}">
                    <span class="buy-price" id="b-price-${b.id}">0 $</span>
                    <span class="buy-sub" id="b-qty-${b.id}">Comprar x1</span>
                </button>
            `;
            card.querySelector(`#b-btn-${b.id}`).addEventListener('click', () => {
                const mult = window.HotelState.runtime.buyMultiplier;
                const amt = mult === 'max' ? window.HotelState.getMaxAffordable(b) : mult;
                if (amt <= 0) return;
                const cost = window.HotelState.getBuildingCost(b, amt);
                if (window.HotelState.spendCoins(cost)) {
                    window.HotelState.getState().buildingCounts[b.id] += amt;
                    window.AudioSys.playCoin();
                    refreshDynamicUI();
                }
            });
            bList.appendChild(card);
        });

        // Árbol de habilidades agrupado por rama
        const sGrid = document.getElementById('skills-grid');
        sGrid.innerHTML = '';
        sGrid.classList.remove('cards-grid');
        sGrid.classList.add('skills-branches');

        const categories = [
            { key: 'click', title: '🔔 Rama Campana y Clic' },
            { key: 'passive', title: '🏨 Rama Habitaciones y Pasivo' },
            { key: 'luck', title: '🍀 Rama Suerte y Casino' }
        ];

        categories.forEach((cat) => {
            const branch = document.createElement('div');
            branch.className = 'skill-branch';
            branch.innerHTML = `<div class="skill-branch-title">${cat.title}</div><div class="cards-grid"></div>`;
            const grid = branch.querySelector('.cards-grid');

            window.HotelState.SKILLS_DEF
                .filter(sk => (sk.category || 'passive') === cat.key)
                .forEach((sk) => {
                    const card = document.createElement('div');
                    card.className = 'skill-card';
                    card.id = `sk-card-${sk.id}`;
                    card.innerHTML = `
                        <div>
                            <h4>⚡ ${sk.name}</h4>
                            <div class="item-desc" style="margin-top:6px;">${sk.desc}</div>
                        </div>
                        <button class="buy-btn" style="width:100%; text-align:center;" id="sk-btn-${sk.id}">
                            <span class="buy-price" id="sk-price-${sk.id}">${window.HotelState.formatNumber(sk.cost)} $</span>
                        </button>
                    `;
                    card.querySelector(`#sk-btn-${sk.id}`).addEventListener('click', () => {
                        const st = window.HotelState.getState();
                        if (st.skillsUnlocked[sk.id]) return;
                        if (window.HotelState.spendCoins(sk.cost)) {
                            st.skillsUnlocked[sk.id] = true;
                            window.AudioSys.playCrit();
                            showToast(`⚡ Habilidad desbloqueada: ${sk.name}`);
                            refreshDynamicUI();
                        }
                    });
                    grid.appendChild(card);
                });

            sGrid.appendChild(branch);
        });

        // VIPs
        const vipGrid = document.getElementById('vip-grid');
        vipGrid.innerHTML = '';
        window.HotelState.VIPS_DEF.forEach((v) => {
            const card = document.createElement('div');
            card.className = 'vip-card';
            card.id = `vip-card-${v.id}`;
            card.innerHTML = `
                <h4 style="color:var(--neon-yellow); font-size:0.95rem;">${v.icon} ${v.name} <span id="vip-status-${v.id}">🔒</span></h4>
                <div class="item-desc" id="vip-story-${v.id}" style="margin-top:6px;"></div>
                <div class="vip-bonus">Bono: ${v.bonusText}</div>
            `;
            vipGrid.appendChild(card);
        });

        // Logros
        const achGrid = document.getElementById('achievements-grid');
        achGrid.innerHTML = '';
        window.HotelState.ACHIEVEMENTS_DEF.forEach((a) => {
            const card = document.createElement('div');
            card.className = 'vip-card';
            card.id = `ach-card-${a.id}`;
            card.innerHTML = `
                <h4 style="color:var(--neon-cyan); font-size:0.9rem;">🏆 ${a.name} <span id="ach-status-${a.id}">🔒</span></h4>
                <div class="item-desc" style="margin-top:4px;">${a.desc} (+8% producción global)</div>
            `;
            achGrid.appendChild(card);
        });
    }

    function refreshDynamicUI() {
        const HS = window.HotelState;
        const st = HS.getState();
        const rt = HS.runtime;

        document.getElementById('display-coins').textContent = `${HS.formatNumber(st.coins)} $`;
        document.getElementById('display-gps').textContent = `${HS.formatNumber(HS.getTotalGPS())} $/s`;
        document.getElementById('display-tokens').textContent = st.prestigeTokens;
        document.getElementById('luck-indicator').textContent = `🍀 Suerte: ${HS.getLuckFactor().toFixed(1)}x`;

        const clickVal = HS.getClickYield(false).value;
        const clickCost = HS.getClickUpgradeCost();
        document.getElementById('click-stats').textContent = `Nivel ${st.clickLevel} | +${HS.formatNumber(clickVal)} $ / clic`;
        document.getElementById('click-cost-text').textContent = `${HS.formatNumber(clickCost)} $`;
        document.getElementById('buy-click-btn').disabled = st.coins < clickCost;
        document.getElementById('bell-yield-preview').textContent = `+${HS.formatNumber(clickVal)} $ por campanada (Tecla Espacio)`;

        // Combo & Frenesí
        const comboPct = Math.min(100, (rt.comboCount / 67) * 100);
        document.getElementById('combo-fill').style.width = `${rt.isFrenzy ? 100 : comboPct}%`;
        document.getElementById('combo-label').textContent = rt.isFrenzy
            ? `🔥 ¡FRENESÍ x${st.skillsUnlocked.sk_frenzy_plus ? 100 : 67}! (${Math.max(0, (rt.frenzyEndTs - Date.now()) / 1000).toFixed(1)}s)`
            : `COMBO: ${rt.comboCount} / 67`;
        document.getElementById('frenzy-badge').classList.toggle('hidden', !rt.isFrenzy);

        // Habitaciones
        HS.BUILDINGS_DEF.forEach((b) => {
            const count = st.buildingCounts[b.id] || 0;
            const amt = rt.buyMultiplier === 'max' ? HS.getMaxAffordable(b) : rt.buyMultiplier;
            const displayAmt = Math.max(1, amt);
            const cost = HS.getBuildingCost(b, displayAmt);

            document.getElementById(`b-count-${b.id}`).textContent = `(${count})`;
            document.getElementById(`b-gps-${b.id}`).textContent = `+${HS.formatNumber(HS.getBuildingGPS(b))} $/s`;
            document.getElementById(`b-price-${b.id}`).textContent = `${HS.formatNumber(cost)} $`;
            document.getElementById(`b-qty-${b.id}`).textContent = `Comprar x${displayAmt}`;
            document.getElementById(`b-btn-${b.id}`).disabled = st.coins < cost || amt === 0;
        });

        // Habilidades
        HS.SKILLS_DEF.forEach((sk) => {
            const unlocked = st.skillsUnlocked[sk.id];
            const card = document.getElementById(`sk-card-${sk.id}`);
            const btn = document.getElementById(`sk-btn-${sk.id}`);
            const price = document.getElementById(`sk-price-${sk.id}`);
            card.classList.toggle('unlocked', unlocked);
            btn.disabled = unlocked || st.coins < sk.cost;
            price.textContent = unlocked ? '✅ ACTIVADO' : `Desbloquear (${HS.formatNumber(sk.cost)} $)`;
        });

        // VIPs
        HS.VIPS_DEF.forEach((v) => {
            const unlocked = st.lifetimeEarnings >= v.req;
            document.getElementById(`vip-card-${v.id}`).classList.toggle('unlocked', unlocked);
            document.getElementById(`vip-status-${v.id}`).textContent = unlocked ? '🌟 ACTIVO' : '🔒';
            document.getElementById(`vip-story-${v.id}`).textContent = unlocked
                ? v.story
                : `Se desbloquea al acumular ${HS.formatNumber(v.req)} $ en ganancias históricas.`;
        });

        // Logros
        HS.ACHIEVEMENTS_DEF.forEach((a) => {
            const unlocked = !!st.achievements[a.id];
            document.getElementById(`ach-card-${a.id}`).classList.toggle('unlocked', unlocked);
            document.getElementById(`ach-status-${a.id}`).textContent = unlocked ? '✅' : '🔒';
        });

        // Prestigio
        const pending = HS.getPendingPrestigeTokens();
        document.getElementById('p-lifetime').textContent = `${HS.formatNumber(st.lifetimeEarnings)} $`;
        document.getElementById('p-current-tokens').textContent = st.prestigeTokens;
        document.getElementById('p-mult-bonus').textContent = `+${Math.round((HS.getPrestigeMultiplier() - 1) * 100)}%`;
        document.getElementById('p-pending-tokens').textContent = pending;
        document.getElementById('trigger-prestige-btn').disabled = pending <= 0;
    }

    function triggerBellClick(clientX, clientY) {
        const HS = window.HotelState;
        const st = HS.getState();
        const rt = HS.runtime;
        const now = Date.now();

        window.AudioSys.playBell();
        if (now - rt.lastClickTs > 3200 && !rt.isFrenzy) {
            rt.comboCount = 0;
        }
        rt.lastClickTs = now;
        rt.comboCount++;
        st.totalClicks++;
        if (rt.comboCount > st.maxCombo) st.maxCombo = rt.comboCount;

        if (rt.comboCount >= 67 && !rt.isFrenzy) {
            rt.isFrenzy = true;
            const dur = st.skillsUnlocked.sk_frenzy_plus ? 12000 : 6700;
            rt.frenzyEndTs = now + dur;
            window.AudioSys.playCrit();
            showToast('🔥 ¡REGLA DEL 67! Modo Frenesí activado.');
        }

        const res = HS.getClickYield(true);
        HS.addCoins(res.value);

        const x = clientX || window.innerWidth * 0.3;
        const y = clientY || window.innerHeight * 0.5;
        if (res.isCrit) {
            window.AudioSys.playCrit();
            spawnFloatingText(x, y, `💥 ¡CRÍTICO! +${HS.formatNumber(res.value)} $`, '#ffe600');
            window.HotelStage.pulseCenter('#ffe600', true);
        } else {
            spawnFloatingText(x, y, `+${HS.formatNumber(res.value)} $`, '#00f5ff');
            window.HotelStage.pulseCenter('#00f5ff', false);
        }

        if (st.skillsUnlocked.sk_cosmic_tip && Math.random() < 0.067) {
            const tip = HS.getTotalGPS() * 10 + 50;
            HS.addCoins(tip);
            spawnFloatingText(x, y - 34, `✨ +${HS.formatNumber(tip)} $`, '#39ff14');
        }

        refreshDynamicUI();
    }

    function wireControls() {
        // Tabs
        document.querySelectorAll('.nav-tab').forEach((tab) => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
                tab.classList.add('active');
                const target = document.getElementById(tab.dataset.tab);
                if (target) target.classList.add('active');
                if (tab.dataset.tab === 'tab-hotel') window.HotelStage.resize();
            });
        });

        // Campana
        const bellBtn = document.getElementById('main-bell-btn');
        bellBtn.addEventListener('click', (e) => {
            const rect = bellBtn.getBoundingClientRect();
            const x = e.clientX || (rect.left + rect.width / 2);
            const y = e.clientY || rect.top;
            triggerBellClick(x, y);
        });

        // Pantalla de bienvenida
        const startOverlay = document.getElementById('start-screen');
        const startBtn = document.getElementById('start-game-btn');
        function enterGame() {
            if (!startScreenOpen) return;
            startScreenOpen = false;
            if (startOverlay) startOverlay.classList.add('hidden');
            window.AudioSys.init();
            window.AudioSys.playBell();
            window.AudioSys.setMusicEnabled(true);
            window.HotelStage.resize();
        }
        if (startBtn) startBtn.addEventListener('click', enterGame);

        // Botón de evento narrativo no intrusivo
        const eventAlertBtn = document.getElementById('event-alert-btn');
        if (eventAlertBtn) {
            eventAlertBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openNarrativeEvent();
            });
        }

        // Tecla Espacio
        window.addEventListener('keydown', (e) => {
            if (startScreenOpen && (e.code === 'Space' || e.code === 'Enter')) {
                e.preventDefault();
                enterGame();
                return;
            }
            if (e.code === 'Space' && !activeModalOpen && !startScreenOpen && document.activeElement.tagName !== 'TEXTAREA') {
                e.preventDefault();
                bellBtn.classList.add('pressed');
                const rect = bellBtn.getBoundingClientRect();
                triggerBellClick(rect.left + rect.width / 2, rect.top);
                setTimeout(() => bellBtn.classList.remove('pressed'), 80);
            }
        });

        // Mejora de campana
        document.getElementById('buy-click-btn').addEventListener('click', () => {
            const cost = window.HotelState.getClickUpgradeCost();
            if (window.HotelState.spendCoins(cost)) {
                window.HotelState.getState().clickLevel++;
                window.AudioSys.playCoin();
                refreshDynamicUI();
            }
        });

        // Multiplicadores de compra
        document.querySelectorAll('.mult-btn[data-mult]').forEach((btn) => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.mult-btn[data-mult]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const val = btn.dataset.mult;
                window.HotelState.runtime.buyMultiplier = val === 'max' ? 'max' : parseInt(val, 10);
                refreshDynamicUI();
            });
        });

        // Prestigio
        document.getElementById('trigger-prestige-btn').addEventListener('click', () => {
            const pending = window.HotelState.getPendingPrestigeTokens();
            if (pending <= 0) return;
            openConfirmModal(
                '🌌 ¿Vender el Hotel 67 a los Alienígenas?',
                `Reiniciarás tus monedas, habitaciones y habilidades a cambio de +${pending} Tokens de Gerencia permanentes (+${pending * 67}% a toda la producción).`,
                () => {
                    const gained = window.HotelState.executePrestige();
                    if (gained > 0) {
                        window.AudioSys.playCrit();
                        showToast(`🌌 ¡Prestigio completado! +${gained} Tokens de Gerencia.`);
                        refreshDynamicUI();
                    }
                }
            );
        });

        // Confirmación modal
        document.getElementById('confirm-yes').addEventListener('click', () => {
            const fn = pendingConfirmAction;
            closeConfirmModal();
            if (fn) fn();
        });
        document.getElementById('confirm-no').addEventListener('click', closeConfirmModal);

        // Utilidades del header
        const musicBtn = document.getElementById('btn-music');
        if (musicBtn) {
            musicBtn.addEventListener('click', () => {
                const on = window.AudioSys.toggleMusic();
                musicBtn.textContent = on ? '🎵 Música: ON' : '🎵 Música: OFF';
            });
        }

        const muteBtn = document.getElementById('btn-mute');
        muteBtn.addEventListener('click', () => {
            const muted = window.AudioSys.toggleMute();
            muteBtn.textContent = muted ? '🔇 Mudo' : '🔊 Audio';
        });

        const crtBtn = document.getElementById('btn-crt');
        crtBtn.addEventListener('click', () => {
            const on = document.body.classList.toggle('crt-enabled');
            crtBtn.textContent = on ? '📺 CRT: ON' : '📺 CRT: OFF';
        });

        // Modal de Guardado / Exportar / Importar
        const saveModal = document.getElementById('save-modal');
        document.getElementById('btn-save-menu').addEventListener('click', () => {
            activeModalOpen = true;
            window.HotelState.save();
            document.getElementById('save-code-area').value = window.HotelState.exportSave();
            saveModal.classList.remove('hidden');
        });
        document.getElementById('save-close-btn').addEventListener('click', () => {
            activeModalOpen = false;
            saveModal.classList.add('hidden');
        });
        document.getElementById('save-copy-btn').addEventListener('click', () => {
            const area = document.getElementById('save-code-area');
            area.select();
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(area.value).catch(() => document.execCommand('copy'));
                } else {
                    document.execCommand('copy');
                }
                showToast('📋 Partida copiada al portapapeles.');
            } catch (err) {
                showToast('Selecciona y copia el código manualmente.');
            }
        });
        document.getElementById('save-import-btn').addEventListener('click', () => {
            const raw = document.getElementById('save-code-area').value;
            try {
                window.HotelState.importSave(raw);
                showToast('✅ Partida importada correctamente.');
                refreshDynamicUI();
                activeModalOpen = false;
                saveModal.classList.add('hidden');
            } catch (err) {
                window.AudioSys.playError();
                showToast('❌ Código de partida inválido.');
            }
        });
        document.getElementById('save-reset-btn').addEventListener('click', () => {
            saveModal.classList.add('hidden');
            openConfirmModal(
                '⚠️ ¿Reiniciar Todo el Progreso?',
                'Esto borrará todas tus monedas, habitaciones, logros y Tokens de Gerencia.',
                () => {
                    window.HotelState.hardReset();
                    showToast('🗑️ Partida reiniciada desde cero.');
                    refreshDynamicUI();
                }
            );
        });
    }

    function startLoops() {
        let lastFrame = performance.now();
        let uiAccum = 0;
        let saveAccum = 0;

        function tick(now) {
            const dt = Math.min(0.2, (now - lastFrame) / 1000);
            lastFrame = now;

            const HS = window.HotelState;
            const st = HS.getState();
            const rt = HS.runtime;

            // Ingreso pasivo
            HS.addCoins(HS.getTotalGPS() * dt);

            // Auto-clic de Skins el Mapache
            if (st.skillsUnlocked.sk_raccoon_clerk) {
                HS.addCoins(HS.getClickYield(false).value * dt);
            }

            // Fin de Frenesí y sincronía de música
            if (rt.isFrenzy && Date.now() >= rt.frenzyEndTs) {
                rt.isFrenzy = false;
                rt.comboCount = 0;
            }
            window.AudioSys.setFrenzyMode(rt.isFrenzy);

            // Aguja de tuberías
            window.HotelMinigames.updatePipeNeedle(dt);

            // Escenario Canvas 60fps
            window.HotelStage.render(dt, rt.isFrenzy);

            // Eventos aleatorios narrativos (no intrusivos)
            randomEventCooldown -= dt;
            if (randomEventCooldown <= 0 && st.lifetimeEarnings >= 250 && !startScreenOpen) {
                randomEventCooldown = 60 + Math.random() * 40;
                queueNarrativeEvent();
            }

            // Actualización UI a 10Hz (cero parpadeo de botones)
            uiAccum += dt;
            if (uiAccum >= 0.1) {
                uiAccum = 0;
                const newAchs = HS.checkAchievements();
                newAchs.forEach(a => {
                    window.AudioSys.playWin();
                    showToast(`🏆 ¡Logro desbloqueado: ${a.name}!`);
                });
                refreshDynamicUI();
            }

            // Autoguardado cada 15s
            saveAccum += dt;
            if (saveAccum >= 15) {
                saveAccum = 0;
                HS.save();
            }

            requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
    }

    window.addEventListener('load', () => {
        const offline = window.HotelState.load();
        buildStaticLists();
        wireControls();
        window.HotelMinigames.init(showToast);
        window.HotelStage.init((cx, cy) => {
            const bonus = window.HotelState.getTotalGPS() * 18 + 67;
            window.HotelState.addCoins(bonus);
            window.AudioSys.playCrit();
            spawnFloatingText(cx, cy, `🌟 ¡ORBE VIP! +${window.HotelState.formatNumber(bonus)} $`, '#ffe600');
            showToast(`🌟 ¡Atrapaste una propina estelar! +${window.HotelState.formatNumber(bonus)} $`);
            refreshDynamicUI();
        });
        refreshDynamicUI();
        if (offline > 1) {
            showToast(`💤 Mientras no estabas ganaste +${window.HotelState.formatNumber(offline)} $`);
        }
        startLoops();
    });
})();
