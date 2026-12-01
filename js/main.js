// Controlador Principal de UI, HUD Flotante, Cajón PS1/PS2, Mascota Skins y Bucle de Juego
(function () {
    let randomEventCooldown = 40;
    let pendingNarrativeEvent = null;
    let activeModalOpen = false;
    let startScreenOpen = true;
    let pendingConfirmAction = null;

    let activeDrawer = null; // 'rooms' | 'minigames' | 'skills' | 'vip' | 'prestige' | null
    let lastCoinDisplayVal = 0;
    let coinPopTimer = null;
    let lastHoverSfxTs = 0;
    let lastPlayerActionTs = Date.now();
    let idleReactionDone = false;
    let recentClickTimestamps = [];
    let lastMascotSpeakTs = 0;
    let mascotReactTimer = null;

    const DRAWER_META = {
        rooms: { icon: '🏨', title: 'HABITACIONES Y MEJORAS' },
        minigames: { icon: '🎰', title: 'CASINO & MINIJUEGOS 67' },
        skills: { icon: '⚡', title: 'ÁRBOL DE HABILIDADES' },
        vip: { icon: '👑', title: 'VIPS & LOGROS DEL HOTEL' },
        prestige: { icon: '🌌', title: 'PRESTIGIO INTERGALÁCTICO' }
    };

    const SKINS_DIALOGUES = {
        welcome: [
            '¡Bienvenido a Hotel 67! Toca la campana o explora los hotspots del vestíbulo.',
            '¡Buenas noches, gerente! Mis garras están listas para contar monedas neón.',
            '¡Turno abierto! Haz clic en las puertas, arcades o tuberías del lobby.'
        ],
        fast_click: [
            '¡Guau! ¡Esos dedos van a 67 fotogramas por segundo!',
            '¡Así se toca la campana! ¡Los huéspedes no paran de soltar propinas!',
            '¡Ritmo arcade puro! ¡Sigue así para encender el Frenesí 67!'
        ],
        crit: [
            '¡CRÍTICO DORADO! ¡Hasta mi corbata neón brilló con ese golpe!',
            '¡Bum! ¡Propina crítica de 6.7x directo a la caja registradora!',
            '¡Qué campanazo! ¡Los fantasmas aplauden desde el piso 67!'
        ],
        frenzy: [
            '🔥 ¡FRENESÍ x67 ACTIVADO! ¡DALE SIN PARAR A LA CAMPANA!',
            '🔥 ¡MODO TURBO 67! ¡El lobby está echando chispas poligonales!'
        ],
        big_buy: [
            '¡Gran inversión! Ese upgrade hará que el dinero llueva solo.',
            '¡Nivelazo de gerencia! El Hotel 67 brilla más que nunca.',
            '¡Excelente compra! Más cuartos, más caos y más monedas.'
        ],
        achievement: [
            '🏆 ¡Logro desbloqueado! +8% permanente a toda la producción.',
            '🏆 ¡Histórico! Colgaré ese trofeo junto a la recepción.'
        ],
        orb: [
            '🌟 ¡Reflejos de mapache! Atrapaste una estrella VIP al vuelo.',
            '🌟 ¡Orbe cósmico cobrado! Qué propinón interdimensional.'
        ],
        idle: [
            '¿Un cafecito de lima? Recuerda revisar el Casino o mejorar habitaciones.',
            'El vestíbulo sigue generando monedas, pero una campanada siempre ayuda.',
            'Psst... haz clic en las tuberías o máquinas arcade del fondo para jugar.'
        ]
    };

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
                playFanfareSfx();
                skinsSpeak('frenzy', true);
                showToast('🔥 ¡Los mapaches aplauden! Frenesí x67 activado.');
            },
            run2: () => {
                const gain = window.HotelState.getTotalGPS() * 20 + 150;
                window.HotelState.addCoins(gain);
                triggerCoinPop();
                skinsSpeak('big_buy');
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
                triggerCoinPop();
                skinsSpeak('big_buy');
                showToast(`👻 ¡Propinas fantasmales! +${window.HotelState.formatNumber(gain)} $`);
            },
            run2: () => {
                const gain = window.HotelState.getClickYield(false).value * 67;
                window.HotelState.addCoins(gain);
                triggerCoinPop();
                skinsSpeak('crit');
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
                triggerCoinPop();
                skinsSpeak('big_buy');
                showToast(`👽 ¡Calificación 67/10! +${window.HotelState.formatNumber(gain)} $`);
            },
            run2: () => {
                window.HotelState.runtime.isFrenzy = true;
                window.HotelState.runtime.frenzyEndTs = Date.now() + 6700;
                playFanfareSfx();
                skinsSpeak('frenzy', true);
                showToast('🛸 ¡Zorgon ama el neón! Frenesí x67 activado.');
            }
        }
    ];

    /* =========================================================
       UTILIDADES DE AUDIO CON FALLBACK SEGURO
       ========================================================= */
    function playHoverSfx() {
        const now = Date.now();
        if (now - lastHoverSfxTs < 70) return;
        lastHoverSfxTs = now;
        window.AudioSys?.playHover?.();
    }

    function playMenuClickSfx() {
        if (window.AudioSys?.playMenuClick) {
            window.AudioSys.playMenuClick();
        } else {
            window.AudioSys?.playCoin?.();
        }
    }

    function playMenuCloseSfx() {
        if (window.AudioSys?.playMenuClose) {
            window.AudioSys.playMenuClose();
        }
    }

    function playBuySfx() {
        if (window.AudioSys?.playBuy) {
            window.AudioSys.playBuy();
        } else {
            window.AudioSys?.playCoin?.();
        }
    }

    function playFanfareSfx() {
        if (window.AudioSys?.playFanfare) {
            window.AudioSys.playFanfare();
        } else {
            window.AudioSys?.playWin?.();
        }
    }

    function playOrbSfx() {
        if (window.AudioSys?.playOrb) {
            window.AudioSys.playOrb();
        } else {
            window.AudioSys?.playCrit?.();
        }
    }

    /* =========================================================
       FEEDBACK VISUAL, TOASTS Y MASCOTA SKINS
       ========================================================= */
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

    function triggerCoinPop() {
        const el = document.getElementById('display-coins');
        if (!el) return;
        el.classList.remove('coin-pop');
        void el.offsetWidth;
        el.classList.add('coin-pop');
        clearTimeout(coinPopTimer);
        coinPopTimer = setTimeout(() => el.classList.remove('coin-pop'), 220);
    }

    function skinsSpeak(category, force = false) {
        const now = Date.now();
        if (!force && now - lastMascotSpeakTs < 2600) return;
        const pool = SKINS_DIALOGUES[category];
        if (!pool || !pool.length) return;
        const line = pool[Math.floor(Math.random() * pool.length)];
        const speechEl = document.getElementById('mascot-speech');
        const widget = document.getElementById('mascot-widget');
        if (speechEl) speechEl.textContent = line;
        if (widget) {
            widget.classList.remove('reacting');
            void widget.offsetWidth;
            widget.classList.add('reacting');
            clearTimeout(mascotReactTimer);
            mascotReactTimer = setTimeout(() => widget.classList.remove('reacting'), 450);
        }
        lastMascotSpeakTs = now;
    }

    function markPlayerAction() {
        lastPlayerActionTs = Date.now();
        idleReactionDone = false;
    }

    /* =========================================================
       CAJÓN DESLIZABLE TRASLÚCIDO (GAME DRAWER)
       ========================================================= */
    function openDrawer(sectionKey, focusTarget = null) {
        if (!DRAWER_META[sectionKey]) return;
        markPlayerAction();

        // Toggle limpio si ya está abierto en la misma sección y no hay focusTarget
        if (activeDrawer === sectionKey && !focusTarget) {
            closeDrawer();
            return;
        }

        activeDrawer = sectionKey;
        playMenuClickSfx();

        const drawer = document.getElementById('game-drawer');
        const backdrop = document.getElementById('drawer-backdrop');
        const iconEl = document.getElementById('drawer-icon');
        const titleEl = document.getElementById('drawer-title');

        if (iconEl) iconEl.textContent = DRAWER_META[sectionKey].icon;
        if (titleEl) titleEl.textContent = DRAWER_META[sectionKey].title;

        document.querySelectorAll('.drawer-section').forEach((sec) => {
            sec.classList.toggle('active', sec.dataset.section === sectionKey);
        });
        document.querySelectorAll('.dock-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.drawer === sectionKey);
        });

        if (drawer) {
            drawer.classList.add('open');
            drawer.setAttribute('aria-hidden', 'false');
        }
        if (backdrop) backdrop.classList.remove('hidden');

        if (sectionKey === 'minigames' && focusTarget === 'pipes') {
            window.HotelMinigames?.focusMinigame?.('pipes');
            const pipesCard = document.getElementById('mg-card-pipes');
            if (pipesCard) {
                setTimeout(() => {
                    pipesCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    pipesCard.classList.add('highlight-focus');
                    setTimeout(() => pipesCard.classList.remove('highlight-focus'), 1200);
                }, 120);
            }
        }

        refreshDynamicUI();
    }

    function closeDrawer(silent = false) {
        if (!activeDrawer) return;
        activeDrawer = null;
        if (!silent) playMenuCloseSfx();

        const drawer = document.getElementById('game-drawer');
        const backdrop = document.getElementById('drawer-backdrop');
        if (drawer) {
            drawer.classList.remove('open');
            drawer.setAttribute('aria-hidden', 'true');
        }
        if (backdrop) backdrop.classList.add('hidden');
        document.querySelectorAll('.dock-btn').forEach((btn) => btn.classList.remove('active'));
    }

    /* =========================================================
       MODALES Y EVENTOS NARRATIVOS
       ========================================================= */
    function openConfirmModal(title, text, onConfirm) {
        activeModalOpen = true;
        pendingConfirmAction = onConfirm;
        document.getElementById('confirm-title').textContent = title;
        document.getElementById('confirm-text').textContent = text;
        document.getElementById('confirm-modal').classList.remove('hidden');
        playMenuClickSfx();
    }

    function closeConfirmModal() {
        activeModalOpen = false;
        pendingConfirmAction = null;
        document.getElementById('confirm-modal').classList.add('hidden');
        playMenuCloseSfx();
    }

    function queueNarrativeEvent() {
        if (pendingNarrativeEvent || activeModalOpen) return;
        pendingNarrativeEvent = NARRATIVE_EVENTS[Math.floor(Math.random() * NARRATIVE_EVENTS.length)];
        const alertBtn = document.getElementById('event-alert-btn');
        if (alertBtn) {
            alertBtn.classList.remove('hidden');
        }
        window.AudioSys?.playCoin?.();
        showToast('📩 ¡Hay un evento esperando en recepción!');
    }

    function openNarrativeEvent() {
        if (activeModalOpen) return;
        const ev = pendingNarrativeEvent || NARRATIVE_EVENTS[Math.floor(Math.random() * NARRATIVE_EVENTS.length)];
        pendingNarrativeEvent = null;
        const alertBtn = document.getElementById('event-alert-btn');
        if (alertBtn) alertBtn.classList.add('hidden');

        activeModalOpen = true;
        playMenuClickSfx();
        document.getElementById('narrative-title').textContent = ev.title;
        document.getElementById('narrative-text').textContent = ev.text;

        const btn1 = document.getElementById('narrative-opt-1');
        const btn2 = document.getElementById('narrative-opt-2');
        btn1.textContent = ev.opt1;
        btn2.textContent = ev.opt2;

        btn1.onclick = () => {
            window.AudioSys?.playWin?.();
            ev.run1();
            document.getElementById('narrative-modal').classList.add('hidden');
            activeModalOpen = false;
            refreshDynamicUI();
        };
        btn2.onclick = () => {
            window.AudioSys?.playWin?.();
            ev.run2();
            document.getElementById('narrative-modal').classList.add('hidden');
            activeModalOpen = false;
            refreshDynamicUI();
        };

        document.getElementById('narrative-modal').classList.remove('hidden');
    }

    /* =========================================================
       CONSTRUCCIÓN ÚNICA DEL DOM (FICHAS COLECCIONABLES)
       ========================================================= */
    function buildStaticLists() {
        // Fichas coleccionables de Habitaciones
        const bList = document.getElementById('buildings-list');
        bList.innerHTML = '';
        window.HotelState.BUILDINGS_DEF.forEach((b) => {
            const card = document.createElement('div');
            card.className = 'item-card';
            card.id = `b-card-${b.id}`;
            card.innerHTML = `
                <div class="card-icon-badge">${b.icon}</div>
                <div class="item-info">
                    <div class="item-title-row">
                        <h3>${b.name}</h3>
                        <span id="b-count-${b.id}" class="count-chip">x0</span>
                    </div>
                    <div class="item-desc">${b.desc}</div>
                    <div class="item-stat-row">
                        <span class="item-stat" id="b-gps-${b.id}">+0.0 $/s</span>
                        <span class="share-pct" id="b-share-pct-${b.id}">0% GPS</span>
                    </div>
                    <div class="share-bar-track">
                        <div class="share-bar-fill" id="b-share-bar-${b.id}"></div>
                    </div>
                </div>
                <button class="buy-btn" id="b-btn-${b.id}">
                    <span class="buy-price" id="b-price-${b.id}">0 $</span>
                    <span class="buy-sub" id="b-qty-${b.id}">Comprar x1</span>
                </button>
            `;
            card.querySelector(`#b-btn-${b.id}`).addEventListener('click', () => {
                markPlayerAction();
                const mult = window.HotelState.runtime.buyMultiplier;
                const amt = mult === 'max' ? window.HotelState.getMaxAffordable(b) : mult;
                if (amt <= 0) return;
                const cost = window.HotelState.getBuildingCost(b, amt);
                if (window.HotelState.spendCoins(cost)) {
                    window.HotelState.getState().buildingCounts[b.id] += amt;
                    playBuySfx();
                    if (amt >= 10 || cost >= 500) {
                        skinsSpeak('big_buy');
                    }
                    refreshDynamicUI();
                }
            });
            bList.appendChild(card);
        });

        // Árbol de habilidades agrupado por rama
        const sGrid = document.getElementById('skills-grid');
        sGrid.innerHTML = '';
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
                            <div class="item-desc" style="margin-top:4px;">${sk.desc}</div>
                        </div>
                        <button class="buy-btn" style="width:100%; text-align:center;" id="sk-btn-${sk.id}">
                            <span class="buy-price" id="sk-price-${sk.id}">${window.HotelState.formatNumber(sk.cost)} $</span>
                        </button>
                    `;
                    card.querySelector(`#sk-btn-${sk.id}`).addEventListener('click', () => {
                        markPlayerAction();
                        const st = window.HotelState.getState();
                        if (st.skillsUnlocked[sk.id]) return;
                        if (window.HotelState.spendCoins(sk.cost)) {
                            st.skillsUnlocked[sk.id] = true;
                            playBuySfx();
                            skinsSpeak('big_buy', true);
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
                <h4 style="color:var(--neon-yellow); font-size:0.92rem;">${v.icon} ${v.name} <span id="vip-status-${v.id}">🔒</span></h4>
                <div class="item-desc" id="vip-story-${v.id}" style="margin-top:5px;"></div>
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
                <h4 style="color:var(--neon-cyan); font-size:0.88rem;">🏆 ${a.name} <span id="ach-status-${a.id}">🔒</span></h4>
                <div class="item-desc" style="margin-top:4px;">${a.desc} (+8% producción global)</div>
            `;
            achGrid.appendChild(card);
        });
    }

    /* =========================================================
       ACTUALIZACIÓN DINÁMICA DEL HUD Y CAJÓN (10Hz)
       ========================================================= */
    function updateDockBadge(id, count) {
        const el = document.getElementById(id);
        if (!el) return;
        if (count > 0) {
            el.textContent = count > 99 ? '99+' : String(count);
            el.classList.remove('hidden');
        } else {
            el.classList.add('hidden');
        }
    }

    function refreshDynamicUI() {
        const HS = window.HotelState;
        const st = HS.getState();
        const rt = HS.runtime;
        const totalGPS = HS.getTotalGPS();

        // HUD Superior Izquierda
        const coinsEl = document.getElementById('display-coins');
        if (coinsEl) {
            coinsEl.textContent = `${HS.formatNumber(st.coins)} $`;
            if (st.coins > lastCoinDisplayVal + Math.max(1, totalGPS * 0.25)) {
                triggerCoinPop();
            }
            lastCoinDisplayVal = st.coins;
        }
        document.getElementById('display-gps').textContent = `${HS.formatNumber(totalGPS)} $/s`;
        document.getElementById('display-tokens').textContent = st.prestigeTokens;
        document.getElementById('luck-indicator').textContent = `🍀 ${HS.getLuckFactor().toFixed(1)}x`;

        // Campana y preview
        const clickVal = HS.getClickYield(false).value;
        const clickCost = HS.getClickUpgradeCost();
        const canBuyClick = st.coins >= clickCost;
        document.getElementById('click-stats').textContent = `Nivel ${st.clickLevel} | +${HS.formatNumber(clickVal)} $ / clic`;
        document.getElementById('click-cost-text').textContent = `${HS.formatNumber(clickCost)} $`;
        document.getElementById('buy-click-btn').disabled = !canBuyClick;
        const clickCard = document.getElementById('click-upgrade-card');
        if (clickCard) {
            clickCard.classList.toggle('affordable', canBuyClick);
        }
        document.getElementById('bell-yield-preview').textContent = `+${HS.formatNumber(clickVal)} $ / clic · [ESPACIO]`;

        // Medidor de Frenesí 67 estilo Turbo/Fever
        const comboPct = Math.min(100, (rt.comboCount / 67) * 100);
        document.getElementById('combo-fill').style.width = `${rt.isFrenzy ? 100 : comboPct}%`;
        document.getElementById('combo-label').textContent = rt.isFrenzy
            ? `🔥 ¡FRENESÍ x${st.skillsUnlocked.sk_frenzy_plus ? 100 : 67}! (${Math.max(0, (rt.frenzyEndTs - Date.now()) / 1000).toFixed(1)}s)`
            : `COMBO: ${rt.comboCount} / 67`;
        document.getElementById('frenzy-badge').classList.toggle('hidden', !rt.isFrenzy);

        const feverMeter = document.getElementById('fever-meter');
        if (feverMeter) {
            feverMeter.classList.remove('tier-0', 'tier-1', 'tier-2', 'tier-3', 'tier-frenzy');
            if (rt.isFrenzy) {
                feverMeter.classList.add('tier-frenzy');
            } else if (rt.comboCount >= 45) {
                feverMeter.classList.add('tier-3');
            } else if (rt.comboCount >= 22) {
                feverMeter.classList.add('tier-2');
            } else if (rt.comboCount >= 1) {
                feverMeter.classList.add('tier-1');
            } else {
                feverMeter.classList.add('tier-0');
            }
        }

        // Habitaciones coleccionables + contribución % al GPS total
        let affordableRoomsCount = canBuyClick ? 1 : 0;
        HS.BUILDINGS_DEF.forEach((b) => {
            const count = st.buildingCounts[b.id] || 0;
            const amt = rt.buyMultiplier === 'max' ? HS.getMaxAffordable(b) : rt.buyMultiplier;
            const displayAmt = Math.max(1, amt);
            const cost = HS.getBuildingCost(b, displayAmt);
            const bGps = HS.getBuildingGPS(b);
            const sharePct = totalGPS > 0 ? Math.min(100, (bGps / totalGPS) * 100) : 0;
            const affordable = st.coins >= cost && amt > 0;
            if (st.coins >= HS.getBuildingCost(b, 1)) affordableRoomsCount++;

            const card = document.getElementById(`b-card-${b.id}`);
            if (card) {
                card.classList.toggle('affordable', affordable);
                card.classList.toggle('locked', !affordable && count === 0);
            }

            document.getElementById(`b-count-${b.id}`).textContent = `x${count}`;
            document.getElementById(`b-gps-${b.id}`).textContent = `+${HS.formatNumber(bGps)} $/s`;
            document.getElementById(`b-share-pct-${b.id}`).textContent = `${sharePct.toFixed(sharePct >= 10 || sharePct === 0 ? 0 : 1)}% GPS`;
            document.getElementById(`b-share-bar-${b.id}`).style.width = `${sharePct}%`;
            document.getElementById(`b-price-${b.id}`).textContent = `${HS.formatNumber(cost)} $`;
            document.getElementById(`b-qty-${b.id}`).textContent = `Comprar x${displayAmt}`;
            document.getElementById(`b-btn-${b.id}`).disabled = !affordable;
        });

        // Habilidades
        let affordableSkillsCount = 0;
        HS.SKILLS_DEF.forEach((sk) => {
            const unlocked = st.skillsUnlocked[sk.id];
            const affordable = !unlocked && st.coins >= sk.cost;
            if (affordable) affordableSkillsCount++;

            const card = document.getElementById(`sk-card-${sk.id}`);
            const btn = document.getElementById(`sk-btn-${sk.id}`);
            const price = document.getElementById(`sk-price-${sk.id}`);
            card.classList.toggle('unlocked', unlocked);
            card.classList.toggle('affordable', affordable);
            btn.disabled = unlocked || !affordable;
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

        // Badges del Game Dock
        updateDockBadge('badge-rooms', affordableRoomsCount);
        updateDockBadge('badge-skills', affordableSkillsCount);
        updateDockBadge('badge-prestige', pending > 0 ? pending : 0);
    }

    /* =========================================================
       ACCIÓN PRINCIPAL: CAMPANA DE RECEPCIÓN
       ========================================================= */
    function triggerBellClick(clientX, clientY) {
        const HS = window.HotelState;
        const st = HS.getState();
        const rt = HS.runtime;
        const now = Date.now();

        markPlayerAction();
        window.AudioSys?.playBell?.();

        if (now - rt.lastClickTs > 3200 && !rt.isFrenzy) {
            rt.comboCount = 0;
        }
        rt.lastClickTs = now;
        rt.comboCount++;
        st.totalClicks++;
        if (rt.comboCount > st.maxCombo) st.maxCombo = rt.comboCount;

        // Detección de clics rápidos para Skins
        recentClickTimestamps.push(now);
        recentClickTimestamps = recentClickTimestamps.filter(ts => now - ts < 1200);
        if (recentClickTimestamps.length >= 6 && !rt.isFrenzy) {
            skinsSpeak('fast_click');
        }

        if (rt.comboCount >= 67 && !rt.isFrenzy) {
            rt.isFrenzy = true;
            const dur = st.skillsUnlocked.sk_frenzy_plus ? 12000 : 6700;
            rt.frenzyEndTs = now + dur;
            playFanfareSfx();
            skinsSpeak('frenzy', true);
            showToast('🔥 ¡REGLA DEL 67! Modo Frenesí activado.');
        }

        const res = HS.getClickYield(true);
        HS.addCoins(res.value);
        triggerCoinPop();

        const x = clientX || window.innerWidth * 0.5;
        const y = clientY || window.innerHeight * 0.55;
        const pulseFn = window.HotelStage?.pulseBell || window.HotelStage?.pulseCenter;

        if (res.isCrit) {
            window.AudioSys?.playCrit?.();
            spawnFloatingText(x, y, `💥 ¡CRÍTICO! +${HS.formatNumber(res.value)} $`, '#ffe600');
            if (pulseFn) pulseFn('#ffe600', true);
            window.HotelStage?.spawnFlyingCoins?.(x, y, 10);
            skinsSpeak('crit');
        } else {
            spawnFloatingText(x, y, `+${HS.formatNumber(res.value)} $`, '#00f5ff');
            if (pulseFn) pulseFn('#00f5ff', false);
            window.HotelStage?.spawnFlyingCoins?.(x, y, 4);
        }

        if (st.skillsUnlocked.sk_cosmic_tip && Math.random() < 0.067) {
            const tip = HS.getTotalGPS() * 10 + 50;
            HS.addCoins(tip);
            spawnFloatingText(x, y - 34, `✨ +${HS.formatNumber(tip)} $`, '#39ff14');
        }

        refreshDynamicUI();
    }

    /* =========================================================
       CONEXIÓN DE CONTROLES, HOTKEYS Y AUDIO UI
       ========================================================= */
    function wireControls() {
        // Sonido hover sutil en botones interactivos
        document.addEventListener('pointerover', (e) => {
            const btn = e.target?.closest?.('button:not(:disabled)');
            if (btn && !startScreenOpen) {
                playHoverSfx();
            }
        });

        // Game Dock -> Cajón Deslizable
        document.querySelectorAll('.dock-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                openDrawer(btn.dataset.drawer);
            });
        });

        // Cierre del Cajón
        document.getElementById('drawer-close-btn')?.addEventListener('click', () => closeDrawer());
        document.getElementById('drawer-backdrop')?.addEventListener('click', () => closeDrawer());

        // Toggle minimizar/mostrar mascota Skins
        const mascotWidget = document.getElementById('mascot-widget');
        const mascotToggle = document.getElementById('mascot-toggle-btn');
        if (mascotToggle && mascotWidget) {
            mascotToggle.addEventListener('click', () => {
                const minimized = mascotWidget.classList.toggle('minimized');
                mascotToggle.textContent = minimized ? '+' : '_';
                playMenuClickSfx();
            });
        }

        // Botón rápido de Campana
        const bellBtn = document.getElementById('main-bell-btn');
        bellBtn.addEventListener('click', (e) => {
            const rect = bellBtn.getBoundingClientRect();
            const x = e.clientX || (rect.left + rect.width / 2);
            const y = e.clientY || rect.top;
            triggerBellClick(x, y);
        });

        // Pantalla de título cinemática CRT
        const startOverlay = document.getElementById('start-screen');
        const startBtn = document.getElementById('start-game-btn');
        function enterGame() {
            if (!startScreenOpen) return;
            startScreenOpen = false;
            markPlayerAction();
            window.AudioSys?.init?.();
            window.AudioSys?.playBell?.();
            window.AudioSys?.setMusicEnabled?.(true);
            if (startOverlay) {
                startOverlay.classList.add('crt-closing');
                setTimeout(() => startOverlay.classList.add('hidden'), 360);
            }
            window.HotelStage?.resize?.();
            skinsSpeak('welcome', true);
        }
        if (startBtn) startBtn.addEventListener('click', enterGame);

        // Botón de evento narrativo
        const eventAlertBtn = document.getElementById('event-alert-btn');
        if (eventAlertBtn) {
            eventAlertBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openNarrativeEvent();
            });
        }

        // Atajos de teclado: Espacio (campana / Press Start), Escape (cerrar modal o cajón)
        window.addEventListener('keydown', (e) => {
            if (startScreenOpen && (e.code === 'Space' || e.code === 'Enter')) {
                e.preventDefault();
                enterGame();
                return;
            }
            if (e.code === 'Escape' && !startScreenOpen) {
                const saveModal = document.getElementById('save-modal');
                const confirmModal = document.getElementById('confirm-modal');
                if (confirmModal && !confirmModal.classList.contains('hidden')) {
                    closeConfirmModal();
                    return;
                }
                if (saveModal && !saveModal.classList.contains('hidden')) {
                    activeModalOpen = false;
                    saveModal.classList.add('hidden');
                    playMenuCloseSfx();
                    return;
                }
                if (activeDrawer) {
                    closeDrawer();
                }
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
            markPlayerAction();
            const cost = window.HotelState.getClickUpgradeCost();
            if (window.HotelState.spendCoins(cost)) {
                window.HotelState.getState().clickLevel++;
                playBuySfx();
                if (cost >= 250) skinsSpeak('big_buy');
                refreshDynamicUI();
            }
        });

        // Multiplicadores de compra
        document.querySelectorAll('.mult-btn[data-mult]').forEach((btn) => {
            btn.addEventListener('click', () => {
                playMenuClickSfx();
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
                        playFanfareSfx();
                        skinsSpeak('achievement', true);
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

        // Utilidades del HUD Arriba Derecha
        const musicBtn = document.getElementById('btn-music');
        if (musicBtn) {
            musicBtn.addEventListener('click', () => {
                const on = window.AudioSys.toggleMusic();
                musicBtn.textContent = on ? '🎵 ON' : '🎵 OFF';
                musicBtn.classList.toggle('active', on);
                playMenuClickSfx();
            });
        }

        const muteBtn = document.getElementById('btn-mute');
        muteBtn.addEventListener('click', () => {
            const muted = window.AudioSys.toggleMute();
            muteBtn.textContent = muted ? '🔇 Mudo' : '🔊 Audio';
            muteBtn.classList.toggle('active', !muted);
        });

        const crtBtn = document.getElementById('btn-crt');
        crtBtn.addEventListener('click', () => {
            const on = document.body.classList.toggle('crt-enabled');
            crtBtn.textContent = on ? '📺 CRT' : '📺 OFF';
            crtBtn.classList.toggle('active', on);
            playMenuClickSfx();
        });

        // Modal de Guardado / Exportar / Importar
        const saveModal = document.getElementById('save-modal');
        document.getElementById('btn-save-menu').addEventListener('click', () => {
            activeModalOpen = true;
            playMenuClickSfx();
            window.HotelState.save();
            document.getElementById('save-code-area').value = window.HotelState.exportSave();
            saveModal.classList.remove('hidden');
        });
        document.getElementById('save-close-btn').addEventListener('click', () => {
            activeModalOpen = false;
            saveModal.classList.add('hidden');
            playMenuCloseSfx();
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
                playMenuClickSfx();
                showToast('📋 Partida copiada al portapapeles.');
            } catch (err) {
                showToast('Selecciona y copia el código manualmente.');
            }
        });
        document.getElementById('save-import-btn').addEventListener('click', () => {
            const raw = document.getElementById('save-code-area').value;
            try {
                window.HotelState.importSave(raw);
                playFanfareSfx();
                showToast('✅ Partida importada correctamente.');
                refreshDynamicUI();
                activeModalOpen = false;
                saveModal.classList.add('hidden');
            } catch (err) {
                window.AudioSys?.playError?.();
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

    /* =========================================================
       BUCLE PRINCIPAL (60fps Stage + 10Hz UI + 15s Autosave)
       ========================================================= */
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
            window.AudioSys?.setFrenzyMode?.(rt.isFrenzy);

            // Aguja de tuberías
            window.HotelMinigames?.updatePipeNeedle?.(dt);

            // Escenario Canvas 60fps
            window.HotelStage?.render?.(dt, rt.isFrenzy);

            // Eventos aleatorios narrativos
            randomEventCooldown -= dt;
            if (randomEventCooldown <= 0 && st.lifetimeEarnings >= 250 && !startScreenOpen) {
                randomEventCooldown = 60 + Math.random() * 40;
                queueNarrativeEvent();
            }

            // Reacción de inactividad de Skins (~24s)
            if (!startScreenOpen && !idleReactionDone && Date.now() - lastPlayerActionTs > 24000) {
                idleReactionDone = true;
                skinsSpeak('idle');
            }

            // Actualización UI a 10Hz
            uiAccum += dt;
            if (uiAccum >= 0.1) {
                uiAccum = 0;
                const newAchs = HS.checkAchievements();
                newAchs.forEach(a => {
                    playFanfareSfx();
                    skinsSpeak('achievement', true);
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

    function handleHotspotAction(action) {
        if (action === 'pipes') {
            openDrawer('minigames', 'pipes');
            return;
        }
        if (DRAWER_META[action]) {
            openDrawer(action);
        }
    }

    window.addEventListener('load', () => {
        const offline = window.HotelState.load();
        buildStaticLists();
        wireControls();
        window.HotelMinigames.init(showToast);

        window.HotelStage.init({
            onBonusClick(cx, cy) {
                const bonus = window.HotelState.getTotalGPS() * 18 + 67;
                window.HotelState.addCoins(bonus);
                playOrbSfx();
                triggerCoinPop();
                spawnFloatingText(cx, cy, `🌟 ¡ORBE VIP! +${window.HotelState.formatNumber(bonus)} $`, '#ffe600');
                window.HotelStage?.spawnFlyingCoins?.(cx, cy, 10);
                skinsSpeak('orb', true);
                showToast(`🌟 ¡Atrapaste una propina estelar! +${window.HotelState.formatNumber(bonus)} $`);
                refreshDynamicUI();
            },
            onBellClick(cx, cy) {
                triggerBellClick(cx, cy);
            },
            onHotspotClick(action) {
                handleHotspotAction(action);
            }
        });

        refreshDynamicUI();
        if (offline > 1) {
            showToast(`💤 Mientras no estabas ganaste +${window.HotelState.formatNumber(offline)} $`);
        }
        startLoops();
    });
})();
