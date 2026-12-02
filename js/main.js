/* ==========================================================================
   HOTEL 67: CAOS Y CORAZÓN — ORQUESTADOR PRINCIPAL UI Y BUCLE DE JUEGO (v2)
   Integra: HotelIcons, AudioSys, HotelState, HotelStory, HotelExpeditions,
            HotelMinigames y HotelStage. Cero emojis.
   ========================================================================== */
(function () {
    'use strict';

    const DRAWER_META = {
        rooms: { title: 'HABITACIONES Y CAMPANA', icon: 'rooms' },
        upgrades: { title: 'SINERGIAS Y HABILIDADES', icon: 'upgrades' },
        expeditions: { title: 'ASCENSOR DIMENSIONAL', icon: 'expeditions' },
        museum: { title: 'MUSEO DE RELIQUIAS Y VIPS', icon: 'museum' },
        minigames: { title: 'SALÓN ARCADE 67', icon: 'minigames' },
        prestige: { title: 'PRESTIGIO Y CONSTELACIÓN', icon: 'prestige' },
        lore: { title: 'DIARIO DEL HOTEL 67', icon: 'lore' },
        stats: { title: 'ESTADÍSTICAS Y LOGROS', icon: 'stats' },
        audio: { title: 'MEZCLADOR DE AUDIO 32-BIT', icon: 'audio' }
    };

    const PHASE_META = {
        morning: { label: 'MAÑANA', icon: 'morning' },
        afternoon: { label: 'TARDE', icon: 'afternoon' },
        night: { label: 'NOCHE', icon: 'night' },
        cosmic67: { label: 'HORA 67', icon: 'cosmic67' }
    };

    const AUTOMATORS_META = [
        { key: 'bell', nodeId: 'auto_bell', name: 'Auto-Campana', desc: 'Toca la campana automáticamente cada segundo.' },
        { key: 'rooms', nodeId: 'auto_rooms', name: 'Auto-Constructor', desc: 'Compra la habitación más rentable cuando sobra saldo.' },
        { key: 'checkins', nodeId: 'auto_checkins', name: 'Auto-Recepción', desc: 'Atiende automáticamente a los huéspedes en la fila.' },
        { key: 'expeditions', nodeId: 'auto_expeditions', name: 'Auto-Ascensor', desc: 'Relanza expediciones al piso más alto desbloqueado.' }
    ];

    // Estado local de UI
    let gameStarted = false;
    let activeDrawer = null;
    let drawerDirty = true;
    let selectedAgentId = 'skins';
    let selectedChallengeId = null;
    let currentMusicLayer = null;
    let lastFrameTs = performance.now();
    let hudAccum = 0;
    let drawerAccum = 0;
    let storyCheckAccum = 0;
    let mascotTimer = 0;
    let chapterOverlayTimer = null;
    let confirmCallback = null;

    // Cola y estado del modal RPG
    const pendingScenes = [];
    const rpgState = {
        open: false,
        scene: null,
        lineIdx: 0,
        fullText: '',
        charIdx: 0,
        typing: false,
        typeTimer: null,
        showingReply: false,
        voiceCounter: 0
    };

    // =========================================================================
    // HELPERS DOM & ICONOS
    // =========================================================================
    const $ = (id) => document.getElementById(id);

    function icon(name, size = 18, className = '') {
        if (window.HotelIcons && typeof window.HotelIcons.get === 'function') {
            return window.HotelIcons.get(name, { size, className });
        }
        return '';
    }

    function fmt(num) {
        if (window.HotelState && typeof window.HotelState.formatNumber === 'function') {
            return window.HotelState.formatNumber(num);
        }
        return String(Math.floor(num || 0));
    }

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function hydrateStaticIcons() {
        document.querySelectorAll('.icon-slot[data-icon]').forEach((el) => {
            const name = el.getAttribute('data-icon');
            const size = parseInt(el.getAttribute('data-size') || '18', 10);
            el.innerHTML = icon(name, size);
        });
    }

    function showToast(message, iconName = 'star') {
        const container = $('toast-container');
        if (!container) return;
        const item = document.createElement('div');
        item.className = 'toast-item';
        item.innerHTML = `${icon(iconName, 16)}<span>${escapeHtml(message)}</span>`;
        container.appendChild(item);
        setTimeout(() => {
            item.classList.add('toast-out');
            setTimeout(() => item.remove(), 260);
        }, 3400);
    }

    function spawnFloatingText(x, y, text, color = '#ffd166') {
        const layer = $('floating-text-layer');
        if (!layer) return;
        const el = document.createElement('div');
        el.className = 'floating-pop';
        el.textContent = text;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.color = color;
        layer.appendChild(el);
        setTimeout(() => el.remove(), 960);
    }

    function setMascotSpeech(text, mood = 'happy') {
        const speech = $('mascot-speech');
        const portrait = $('mascot-portrait');
        if (speech && text) speech.textContent = text;
        if (portrait && window.HotelStory && typeof window.HotelStory.getPortraitSVG === 'function') {
            portrait.innerHTML = window.HotelStory.getPortraitSVG('skins', mood);
        }
    }

    function hasBlockingModal() {
        const ids = ['start-screen', 'rpg-modal', 'confirm-modal', 'save-modal', 'chapter-overlay'];
        return ids.some((id) => {
            const el = $(id);
            return el && !el.classList.contains('hidden');
        });
    }

    // =========================================================================
    // MODALES DE CONFIRMACIÓN Y GUARDADO
    // =========================================================================
    function openConfirmModal(title, text, onConfirm) {
        const modal = $('confirm-modal');
        if (!modal) return;
        $('confirm-title').textContent = title;
        $('confirm-text').textContent = text;
        confirmCallback = onConfirm;
        modal.classList.remove('hidden');
        if (window.AudioSys) window.AudioSys.playMenuClick();
    }

    function closeConfirmModal() {
        const modal = $('confirm-modal');
        if (modal) modal.classList.add('hidden');
        confirmCallback = null;
    }

    function openSaveModal() {
        const modal = $('save-modal');
        const area = $('save-code-area');
        if (!modal || !area) return;
        if (window.HotelState) {
            window.HotelState.save();
            area.value = window.HotelState.exportSave();
        }
        modal.classList.remove('hidden');
        if (window.AudioSys) window.AudioSys.playMenuClick();
    }

    function closeSaveModal() {
        const modal = $('save-modal');
        if (modal) modal.classList.add('hidden');
        if (window.AudioSys) window.AudioSys.playMenuClose();
    }

    // =========================================================================
    // TRANSICIÓN CINEMATOGRÁFICA DE CAPÍTULO
    // =========================================================================
    function showChapterOverlay(chapter, title, subtitle) {
        const overlay = $('chapter-overlay');
        if (!overlay) return;
        const romans = ['I', 'II', 'III', 'IV', 'V', 'VI'];
        const roman = romans[(chapter || 1) - 1] || String(chapter || 1);
        $('chapter-num').textContent = `CAPÍTULO ${roman}`;
        $('chapter-title').textContent = title || 'HOTEL 67';
        $('chapter-subtitle').textContent = subtitle || '';
        overlay.classList.remove('hidden');
        if (window.AudioSys) window.AudioSys.playSfx('chapter_sting');

        if (chapterOverlayTimer) clearTimeout(chapterOverlayTimer);
        chapterOverlayTimer = setTimeout(() => {
            overlay.classList.add('hidden');
        }, 3600);
    }

    // =========================================================================
    // ESCENA RPG VISUAL NOVEL PS1
    // =========================================================================
    function stopTypewriter() {
        if (rpgState.typeTimer) {
            clearInterval(rpgState.typeTimer);
            rpgState.typeTimer = null;
        }
        rpgState.typing = false;
    }

    function renderRpgLine(speakerId, speakerName, mood, text) {
        stopTypewriter();
        const portraitEl = $('rpg-portrait');
        const speakerEl = $('rpg-speaker');
        const textEl = $('rpg-text');
        const choicesEl = $('rpg-choices');
        const nextBtn = $('rpg-next-btn');

        if (portraitEl && window.HotelStory) {
            portraitEl.innerHTML = window.HotelStory.getPortraitSVG(speakerId || 'narrator', mood || 'neutral');
        }
        if (speakerEl) speakerEl.textContent = speakerName || 'HOTEL 67';
        if (choicesEl) choicesEl.classList.add('hidden');
        if (nextBtn) nextBtn.classList.remove('hidden');

        rpgState.fullText = text || '';
        rpgState.charIdx = 0;
        rpgState.typing = true;
        rpgState.voiceCounter = 0;
        if (textEl) textEl.textContent = '';

        rpgState.typeTimer = setInterval(() => {
            if (rpgState.charIdx >= rpgState.fullText.length) {
                stopTypewriter();
                return;
            }
            const ch = rpgState.fullText[rpgState.charIdx];
            rpgState.charIdx += 1;
            if (textEl) textEl.textContent = rpgState.fullText.slice(0, rpgState.charIdx);
            if (ch && ch.trim() !== '') {
                rpgState.voiceCounter += 1;
                if (rpgState.voiceCounter % 3 === 0 && window.AudioSys && typeof window.AudioSys.playVoice === 'function') {
                    window.AudioSys.playVoice(speakerId || 'narrator');
                }
            }
        }, 20);
    }

    function showRpgChoices(scene) {
        const choicesEl = $('rpg-choices');
        const nextBtn = $('rpg-next-btn');
        if (!choicesEl || !scene.choices || !scene.choices.length) {
            closeRpgScene();
            return;
        }
        if (nextBtn) nextBtn.classList.add('hidden');
        choicesEl.classList.remove('hidden');
        choicesEl.innerHTML = scene.choices.map((c, idx) => `
            <button class="rpg-choice-btn" data-choice-idx="${idx}" type="button">
                <span class="rpg-choice-label">${escapeHtml(c.label)}</span>
                ${c.hint ? `<span class="rpg-choice-hint">${escapeHtml(c.hint)}</span>` : ''}
            </button>
        `).join('');

        choicesEl.querySelectorAll('.rpg-choice-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-choice-idx'), 10);
                if (window.AudioSys) window.AudioSys.playMenuClick();
                const res = window.HotelStory.applyChoice(scene.id, idx);
                choicesEl.classList.add('hidden');
                if (res && res.endingUnlocked) {
                    showToast(`Final desbloqueado: ${res.endingUnlocked.title || res.endingUnlocked}`, 'crown');
                }
                if (res && res.reply) {
                    rpgState.showingReply = true;
                    renderRpgLine(res.reply.speaker, res.reply.speakerName, res.reply.mood, res.reply.text);
                } else {
                    closeRpgScene();
                }
                drawerDirty = true;
            });
        });
    }

    function openRpgScene(sceneId) {
        if (!window.HotelStory) return;
        const scene = window.HotelStory.getScene(sceneId);
        if (!scene) return;

        if (rpgState.open) {
            if (!pendingScenes.includes(sceneId)) pendingScenes.push(sceneId);
            updateEventAlertBtn();
            return;
        }

        const modal = $('rpg-modal');
        if (!modal) return;
        rpgState.open = true;
        rpgState.scene = scene;
        rpgState.lineIdx = 0;
        rpgState.showingReply = false;

        $('rpg-title').textContent = scene.title || 'ESCENA DEL HOTEL 67';
        modal.classList.remove('hidden');
        if (window.AudioSys) window.AudioSys.playSfx('ui_open');

        const firstLine = scene.lines && scene.lines[0];
        if (firstLine) {
            renderRpgLine(firstLine.speaker, firstLine.speakerName, firstLine.mood, firstLine.text);
        } else {
            showRpgChoices(scene);
        }
        updateEventAlertBtn();
    }

    function advanceRpgScene() {
        if (!rpgState.open || !rpgState.scene) return;
        if (rpgState.typing) {
            stopTypewriter();
            const textEl = $('rpg-text');
            if (textEl) textEl.textContent = rpgState.fullText;
            return;
        }
        if (rpgState.showingReply) {
            closeRpgScene();
            return;
        }

        rpgState.lineIdx += 1;
        const lines = rpgState.scene.lines || [];
        if (rpgState.lineIdx < lines.length) {
            const ln = lines[rpgState.lineIdx];
            renderRpgLine(ln.speaker, ln.speakerName, ln.mood, ln.text);
        } else if (rpgState.scene.choices && rpgState.scene.choices.length > 0) {
            showRpgChoices(rpgState.scene);
        } else {
            closeRpgScene();
        }
    }

    function closeRpgScene() {
        stopTypewriter();
        const modal = $('rpg-modal');
        if (modal) modal.classList.add('hidden');
        rpgState.open = false;
        rpgState.scene = null;
        rpgState.showingReply = false;
        if (window.AudioSys) window.AudioSys.playMenuClose();
        drawerDirty = true;

        if (pendingScenes.length > 0) {
            const nextId = pendingScenes.shift();
            setTimeout(() => openRpgScene(nextId), 260);
        }
        updateEventAlertBtn();
    }

    function updateEventAlertBtn() {
        const btn = $('event-alert-btn');
        if (!btn) return;
        const hasExpEvent = window.HotelExpeditions && !!window.HotelExpeditions.getActiveEvent();
        const hasPending = pendingScenes.length > 0 || hasExpEvent;
        btn.classList.toggle('hidden', !hasPending);
    }

    // =========================================================================
    // CAJÓN DESLIZABLE (9 SECCIONES)
    // =========================================================================
    function openDrawer(key, focusMiniGameId = null) {
        if (!DRAWER_META[key]) return;
        if (activeDrawer === key && !focusMiniGameId) {
            closeDrawer();
            return;
        }

        activeDrawer = key;
        const meta = DRAWER_META[key];
        $('drawer-icon').innerHTML = icon(meta.icon, 20);
        $('drawer-title').textContent = meta.title;

        document.querySelectorAll('.drawer-section').forEach((sec) => sec.classList.add('hidden'));
        const target = $(`section-${key}`);
        if (target) target.classList.remove('hidden');

        document.querySelectorAll('.dock-btn[data-drawer]').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-drawer') === key);
        });

        $('drawer-backdrop').classList.remove('hidden');
        $('game-drawer').classList.remove('hidden');

        if (window.AudioSys) window.AudioSys.playMenuClick();
        renderActiveDrawer(true);

        if (key === 'minigames' && focusMiniGameId && window.HotelMinigames) {
            window.HotelMinigames.focusMinigame(focusMiniGameId);
        }
    }

    function closeDrawer() {
        if (!activeDrawer) return;
        activeDrawer = null;
        $('drawer-backdrop').classList.add('hidden');
        $('game-drawer').classList.add('hidden');
        document.querySelectorAll('.dock-btn[data-drawer]').forEach((btn) => btn.classList.remove('active'));
        if (window.AudioSys) window.AudioSys.playMenuClose();
    }

    function renderActiveDrawer(force = false) {
        if (!activeDrawer) return;
        if (!force && !drawerDirty) return;
        drawerDirty = false;

        switch (activeDrawer) {
            case 'rooms': renderRoomsSection(); break;
            case 'upgrades': renderUpgradesSection(); break;
            case 'expeditions': renderExpeditionsSection(); break;
            case 'museum': renderMuseumSection(); break;
            case 'minigames': break; // HotelMinigames actualiza sus propios controles y cooldowns
            case 'prestige': renderPrestigeSection(); break;
            case 'lore': renderLoreSection(); break;
            case 'stats': renderStatsSection(); break;
            case 'audio': syncAudioSectionUI(); break;
        }
    }

    // --- 1. HABITACIONES ---
    function renderRoomsSection() {
        const HS = window.HotelState;
        const st = HS.getState();
        const mult = HS.runtime.buyMultiplier || 1;

        document.querySelectorAll('.mult-btn').forEach((btn) => {
            const val = btn.getAttribute('data-mult');
            btn.classList.toggle('active', String(mult) === val);
        });

        const clickCost = HS.getClickUpgradeCost();
        const rawClickYield = HS.getClickYield(false);
        const clickYield = rawClickYield && typeof rawClickYield === 'object' ? rawClickYield.value : rawClickYield;
        const clickStatsEl = $('click-stats');
        const clickCostEl = $('click-cost-text');
        const clickBtn = $('buy-click-btn');
        if (clickStatsEl) clickStatsEl.textContent = `Nivel ${st.clickLevel} · +$${fmt(clickYield)} / clic`;
        if (clickCostEl) clickCostEl.textContent = `$${fmt(clickCost)}`;
        if (clickBtn) clickBtn.disabled = st.coins < clickCost;

        const list = $('buildings-list');
        if (!list) return;

        list.innerHTML = HS.BUILDINGS_DEF.map((b) => {
            const count = HS.getRoomCount(b.id);
            const qty = mult === 'max' ? Math.max(1, HS.getMaxAffordable(b)) : Number(mult);
            const cost = HS.getBuildingCost(b, qty);
            const canAfford = st.coins >= cost;
            const gps = HS.getBuildingGPS(b);
            const ectoPs = (b.ectoplasmRate || 0) * count;
            const nextMs = HS.MILESTONES.find((m) => count < m) || 100;
            const prevMs = [...HS.MILESTONES].reverse().find((m) => count >= m) || 0;
            const msPct = count >= 100 ? 100 : Math.max(0, Math.min(100, ((count - prevMs) / Math.max(1, nextMs - prevMs)) * 100));

            return `
                <div class="ps1-card room-card">
                    <div class="card-left">
                        <div class="card-icon-box">${icon(b.iconName || 'rooms', 22)}</div>
                        <div class="card-info">
                            <div class="card-title-row">
                                <span class="card-title">${escapeHtml(b.name)}</span>
                                <span class="room-count-pill">x${count}</span>
                            </div>
                            <div class="card-desc">${escapeHtml(b.desc)}</div>
                            <div class="room-meta">
                                <span>+$${fmt(gps)}/s</span>
                                ${ectoPs > 0 ? `<span>+${fmt(ectoPs)} ECTO/s</span>` : ''}
                                <span>Hito x${HS.getRoomMilestoneMult(b.id).toFixed(1)}</span>
                            </div>
                            <div class="milestone-bar-wrap">
                                <div class="milestone-bar"><div class="milestone-fill" style="width:${msPct.toFixed(1)}%"></div></div>
                                <span class="milestone-label">${count >= 100 ? 'HITOS MAX' : `HITO ${count}/${nextMs}`}</span>
                            </div>
                        </div>
                    </div>
                    <button class="btn-buy buy-room-btn" data-room-id="${b.id}" data-qty="${qty}" ${canAfford ? '' : 'disabled'} type="button">
                        <span class="btn-buy-label">COMPRAR +${qty}</span>
                        <span class="btn-buy-cost">$${fmt(cost)}</span>
                    </button>
                </div>
            `;
        }).join('');

        list.querySelectorAll('.buy-room-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const roomId = btn.getAttribute('data-room-id');
                const qty = parseInt(btn.getAttribute('data-qty') || '1', 10);
                const res = HS.buyBuilding(roomId, qty);
                if (res === true || (res && (res.ok || res.bought > 0))) {
                    if (window.AudioSys) window.AudioSys.playBuy();
                    drawerDirty = true;
                    renderRoomsSection();
                    updateHUD();
                } else if (window.AudioSys) {
                    window.AudioSys.playError();
                }
            });
        });
    }

    // --- 2. MEJORAS Y SINERGIAS ---
    function renderUpgradesSection() {
        const HS = window.HotelState;
        const st = HS.getState();

        const synList = $('synergies-list');
        if (synList) {
            synList.innerHTML = HS.SYNERGIES_DEF.map((syn) => {
                const bought = !!(st.rooms.synergiesUnlocked && st.rooms.synergiesUnlocked[syn.id]);
                const haveReq = HS.getRoomCount(syn.reqRoomId) >= syn.reqCount;
                const canAfford = haveReq
                    && st.coins >= (syn.costCoins || 0)
                    && st.reputation >= (syn.costRep || 0)
                    && st.ectoplasm >= (syn.costEcto || 0);

                return `
                    <div class="ps1-card ${bought ? 'card-bought' : ''}">
                        <div class="card-title-row">
                            ${icon(syn.iconName || 'bolt', 18)}
                            <span class="card-title">${escapeHtml(syn.name)}</span>
                        </div>
                        <div class="card-desc">${escapeHtml(syn.desc)}</div>
                        <div class="cost-chips">
                            ${syn.costCoins ? `<span class="cost-chip coins">$${fmt(syn.costCoins)}</span>` : ''}
                            ${syn.costRep ? `<span class="cost-chip rep">${fmt(syn.costRep)} REP</span>` : ''}
                            ${syn.costEcto ? `<span class="cost-chip ecto">${fmt(syn.costEcto)} ECTO</span>` : ''}
                        </div>
                        ${bought
                            ? `<span class="status-pill ok">${icon('check', 12)} ACTIVA</span>`
                            : `<button class="btn-neon-action buy-syn-btn" data-syn-id="${syn.id}" ${canAfford ? '' : 'disabled'} type="button">${haveReq ? 'ACTIVAR SINERGIA' : `REQ: ${syn.reqCount} SALAS`}</button>`
                        }
                    </div>
                `;
            }).join('');

            synList.querySelectorAll('.buy-syn-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-syn-id');
                    const res = HS.buySynergy(id);
                    if (res === true || (res && res.ok)) {
                        if (window.AudioSys) window.AudioSys.playBuy();
                        showToast('Sinergia activada en el hotel.', 'bolt');
                        renderUpgradesSection();
                        updateHUD();
                    } else if (window.AudioSys) {
                        window.AudioSys.playError();
                    }
                });
            });
        }

        const skillsGrid = $('skills-grid');
        if (skillsGrid) {
            skillsGrid.innerHTML = HS.SKILLS_DEF.map((sk) => {
                const bought = !!(st.skillsUnlocked && st.skillsUnlocked[sk.id]);
                const canAfford = st.coins >= (sk.cost || 0)
                    && st.reputation >= (sk.costRep || 0)
                    && st.ectoplasm >= (sk.costEcto || 0);

                return `
                    <div class="ps1-card ${bought ? 'card-bought' : ''}">
                        <div class="card-title-row">
                            ${icon(sk.iconName || 'upgrades', 18)}
                            <span class="card-title">${escapeHtml(sk.name)}</span>
                        </div>
                        <div class="card-desc">${escapeHtml(sk.desc)}</div>
                        <div class="cost-chips">
                            ${sk.cost ? `<span class="cost-chip coins">$${fmt(sk.cost)}</span>` : ''}
                            ${sk.costRep ? `<span class="cost-chip rep">${fmt(sk.costRep)} REP</span>` : ''}
                            ${sk.costEcto ? `<span class="cost-chip ecto">${fmt(sk.costEcto)} ECTO</span>` : ''}
                        </div>
                        ${bought
                            ? `<span class="status-pill ok">${icon('check', 12)} DESBLOQUEADA</span>`
                            : `<button class="btn-neon-action buy-skill-btn" data-skill-id="${sk.id}" ${canAfford ? '' : 'disabled'} type="button">DESBLOQUEAR</button>`
                        }
                    </div>
                `;
            }).join('');

            skillsGrid.querySelectorAll('.buy-skill-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-skill-id');
                    const res = HS.buySkill(id);
                    if (res === true || (res && res.ok)) {
                        if (window.AudioSys) window.AudioSys.playBuy();
                        showToast('Habilidad de Run adquirida.', 'upgrades');
                        renderUpgradesSection();
                        updateHUD();
                    } else if (window.AudioSys) {
                        window.AudioSys.playError();
                    }
                });
            });
        }
    }

    // --- 3. EXPEDICIONES POR ASCENSOR ---
    function renderExpeditionsSection() {
        const EX = window.HotelExpeditions;
        if (!EX) return;

        const active = EX.getActiveExpedition();
        const activeCard = $('expedition-active-card');
        if (activeCard) {
            if (active) {
                activeCard.classList.remove('hidden');
                const pct = Math.round((active.progress || 0) * 100);
                activeCard.innerHTML = `
                    <div class="card-title-row" style="justify-content:space-between;">
                        <span class="card-title">${icon('expeditions', 16)} ${escapeHtml(active.floorName || `Piso ${active.floorId}`)}</span>
                        <span class="room-count-pill">${active.remainingSec}s</span>
                    </div>
                    <div class="card-desc">Agente en misión: <strong>${escapeHtml(active.agentName || active.agentId)}</strong></div>
                    <div class="milestone-bar-wrap" style="margin:10px 0;">
                        <div class="milestone-bar"><div class="milestone-fill" style="width:${pct}%"></div></div>
                        <span class="milestone-label">${pct}%</span>
                    </div>
                    <button id="cancel-expedition-btn" class="btn-danger" type="button">ABORTAR ASCENSOR</button>
                `;
                const cancelBtn = $('cancel-expedition-btn');
                if (cancelBtn) {
                    cancelBtn.addEventListener('click', () => {
                        EX.cancelExpedition();
                        if (window.AudioSys) window.AudioSys.playMenuClose();
                        renderExpeditionsSection();
                    });
                }
            } else {
                activeCard.classList.add('hidden');
                activeCard.innerHTML = '';
            }
        }

        const ev = EX.getActiveEvent();
        const evBox = $('expedition-event-box');
        if (evBox) {
            if (ev) {
                evBox.classList.remove('hidden');
                evBox.innerHTML = `
                    <div class="card-title-row">
                        ${icon(ev.iconName || 'quest', 18)}
                        <span class="card-title">EVENTO EN RUTA: ${escapeHtml(ev.title)}</span>
                    </div>
                    <div class="card-desc">${escapeHtml(ev.desc)}</div>
                    <div class="exp-event-choices">
                        ${(ev.choices || []).map((c, idx) => `
                            <button class="exp-choice-btn" data-exp-choice="${idx}" type="button">
                                <strong>${escapeHtml(c.label)}</strong>
                                ${c.hint ? `<div class="card-desc">${escapeHtml(c.hint)}</div>` : ''}
                            </button>
                        `).join('')}
                    </div>
                `;
                evBox.querySelectorAll('.exp-choice-btn').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const idx = parseInt(btn.getAttribute('data-exp-choice'), 10);
                        const res = EX.resolveEventChoice(idx);
                        if (res && res.ok) {
                            if (window.AudioSys) window.AudioSys.playMenuClick();
                            showToast(res.outcomeText || res.message || 'Decisión de expedición resuelta.', 'expeditions');
                            renderExpeditionsSection();
                            updateEventAlertBtn();
                        }
                    });
                });
            } else {
                evBox.classList.add('hidden');
                evBox.innerHTML = '';
            }
        }

        const agentsBar = $('expedition-agents-bar');
        if (agentsBar) {
            const agents = EX.getAgents();
            agentsBar.innerHTML = agents.map((ag) => `
                <button class="agent-card ${selectedAgentId === ag.id ? 'selected' : ''}" data-agent-id="${ag.id}" type="button">
                    <div class="card-title-row">
                        ${icon(ag.iconName || 'raccoon', 18)}
                        <span class="card-title">${escapeHtml(ag.name)}</span>
                    </div>
                    <div class="card-desc">${escapeHtml(ag.role)} — ${escapeHtml(ag.desc)}</div>
                </button>
            `).join('');

            agentsBar.querySelectorAll('.agent-card').forEach((btn) => {
                btn.addEventListener('click', () => {
                    selectedAgentId = btn.getAttribute('data-agent-id');
                    if (window.AudioSys) window.AudioSys.playHover();
                    renderExpeditionsSection();
                });
            });
        }

        const floorsList = $('expedition-floors-list');
        if (floorsList) {
            const floors = EX.getFloors();
            floorsList.innerHTML = floors.map((fl) => `
                <div class="ps1-card floor-card">
                    <div class="card-left">
                        <div class="card-icon-box">${icon(fl.iconName || 'expeditions', 22)}</div>
                        <div class="card-info">
                            <div class="card-title-row">
                                <span class="card-title">${escapeHtml(fl.name)}</span>
                                ${fl.cleared ? `<span class="status-pill ok">${icon('check', 11)} EXPLORADO</span>` : ''}
                            </div>
                            <div class="card-desc">${escapeHtml(fl.theme)}</div>
                            <div class="cost-chips">
                                <span class="cost-chip coins">${fl.durationSec}s</span>
                                <span class="cost-chip keys">${fl.keyCost > 0 ? `${fl.keyCost} LLAVE(S)` : 'GRATIS'}</span>
                                <span class="cost-chip rep">RELIQUIA ${Math.round((fl.relicChance || 0) * 100)}%</span>
                            </div>
                        </div>
                    </div>
                    <button class="btn-neon-action start-floor-btn" data-floor-id="${fl.id}" ${fl.canStart && !active ? '' : 'disabled'} type="button">
                        ${fl.unlocked ? (active ? 'EN CURSO' : 'ENVIAR') : (fl.blockReason || 'BLOQUEADO')}
                    </button>
                </div>
            `).join('');

            floorsList.querySelectorAll('.start-floor-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const floorId = parseInt(btn.getAttribute('data-floor-id'), 10);
                    const res = EX.startExpedition(floorId, selectedAgentId);
                    if (res && res.ok) {
                        if (window.AudioSys) window.AudioSys.playSfx('elevator_ding');
                        showToast(`Ascensor enviado al Piso ${floorId}.`, 'expeditions');
                        renderExpeditionsSection();
                        updateHUD();
                    } else {
                        if (window.AudioSys) window.AudioSys.playError();
                        showToast((res && res.reason) || 'No se puede iniciar expedición.', 'lock');
                    }
                });
            });
        }
    }

    // --- 4. MUSEO DE RELIQUIAS Y VIPS ---
    function renderMuseumSection() {
        const EX = window.HotelExpeditions;
        const HS = window.HotelState;
        const st = HS.getState();

        const slotsBar = $('relic-slots-bar');
        const invGrid = $('relics-inventory-grid');
        if (EX && slotsBar && invGrid) {
            const equipped = EX.getEquippedRelics();
            const relics = EX.getRelics();

            slotsBar.innerHTML = equipped.map((entry, idx) => {
                const rel = entry && typeof entry === 'object' && 'relic' in entry ? entry.relic : entry;
                if (!rel) {
                    return `
                        <div class="relic-slot" data-slot-idx="${idx}">
                            ${icon('relic', 20)}
                            <span class="card-desc">Ranura #${idx + 1} vacía</span>
                        </div>
                    `;
                }
                return `
                    <div class="relic-slot filled rarity-${rel.rarity || 'common'}" data-slot-idx="${idx}" title="Clic para desequipar">
                        ${icon(rel.iconName || 'relic', 22)}
                        <strong class="card-title" style="font-size:12px;">${escapeHtml(rel.name)}</strong>
                        <span class="card-desc" style="font-size:10px;">Clic para quitar</span>
                    </div>
                `;
            }).join('');

            slotsBar.querySelectorAll('.relic-slot.filled').forEach((el) => {
                el.addEventListener('click', () => {
                    const idx = parseInt(el.getAttribute('data-slot-idx'), 10);
                    EX.unequipRelic(idx);
                    if (window.AudioSys) window.AudioSys.playMenuClose();
                    renderMuseumSection();
                    updateHUD();
                });
            });

            invGrid.innerHTML = relics.map((rel) => `
                <div class="ps1-card relic-card rarity-${rel.rarity || 'common'} ${rel.owned ? '' : 'locked'} ${rel.equipped ? 'card-bought' : ''}" data-relic-id="${rel.id}" data-equipped-slot="${rel.equippedSlot != null ? rel.equippedSlot : ''}">
                    <div class="card-title-row" style="justify-content:space-between;">
                        <span class="card-title-row">${icon(rel.iconName || 'relic', 18)} <span class="card-title">${escapeHtml(rel.owned ? rel.name : 'Reliquia Desconocida')}</span></span>
                        <span class="rarity-tag">${escapeHtml(rel.rarity || 'common')}</span>
                    </div>
                    <div class="card-desc">${escapeHtml(rel.owned ? rel.desc : 'Explora pisos del Ascensor Dimensional para hallarla.')}</div>
                    ${rel.owned ? `<div class="card-desc" style="font-style:italic;margin-top:4px;">${escapeHtml(rel.flavor || '')}</div>` : ''}
                    ${rel.equipped ? `<span class="status-pill ok" style="margin-top:6px;">${icon('check', 11)} EQUIPADA</span>` : ''}
                </div>
            `).join('');

            invGrid.querySelectorAll('.relic-card:not(.locked)').forEach((el) => {
                el.addEventListener('click', () => {
                    const relId = el.getAttribute('data-relic-id');
                    const eqSlot = el.getAttribute('data-equipped-slot');
                    if (eqSlot !== '') {
                        EX.unequipRelic(parseInt(eqSlot, 10));
                        if (window.AudioSys) window.AudioSys.playMenuClose();
                    } else {
                        EX.equipRelic(relId);
                        if (window.AudioSys) window.AudioSys.playBuy();
                    }
                    renderMuseumSection();
                    updateHUD();
                });
            });
        }

        const vipGrid = $('vip-grid');
        if (vipGrid) {
            const totalRooms = HS.getTotalRooms();
            vipGrid.innerHTML = HS.VIPS_DEF.map((vip) => {
                const unlocked = totalRooms >= (vip.req || 0);
                return `
                    <div class="ps1-card ${unlocked ? 'card-bought' : 'lore-entry-card locked'}">
                        <div class="card-title-row">
                            ${icon(vip.iconName || 'crown', 18)}
                            <span class="card-title">${escapeHtml(vip.name)}</span>
                        </div>
                        <div class="card-desc">${escapeHtml(vip.bonusText || '')}</div>
                        <div class="card-desc" style="margin-top:4px;">${unlocked ? escapeHtml(vip.story || '') : `Requiere ${vip.req} habitaciones totales.`}</div>
                    </div>
                `;
            }).join('');
        }
    }

    // --- 6. PRESTIGIO, CONSTELACIÓN, AUTOMATIZADORES, MERCADO NEGRO, DESAFÍOS ---
    function renderPrestigeSection() {
        const HS = window.HotelState;
        const st = HS.getState();
        const pendingTokens = HS.getPendingPrestigeTokens();
        const pendingShards = HS.getPendingShards67();

        $('p-run-num').textContent = `#${st.prestige.run}`;
        $('p-lifetime').textContent = `$${fmt(st.runEarnings)}`;
        $('p-current-tokens').textContent = fmt(st.prestige.tokens);
        $('p-current-shards').textContent = fmt(st.prestige.shards67);
        $('p-mult-bonus').textContent = `x${HS.getPrestigeMultiplier().toFixed(2)}`;
        $('p-pending-tokens').textContent = fmt(pendingTokens);
        $('p-pending-shards').textContent = fmt(pendingShards);

        const triggerBtn = $('trigger-prestige-btn');
        if (triggerBtn) triggerBtn.disabled = pendingTokens <= 0;

        // Constelación
        const constGrid = $('constellation-grid');
        if (constGrid) {
            constGrid.innerHTML = HS.CONSTELLATION_DEF.map((node) => {
                const lvl = HS.getConstellationLevel(node.id);
                const maxed = lvl >= node.maxLevel;
                const reqOk = !node.reqNode || HS.getConstellationLevel(node.reqNode) > 0;
                const cost = HS.getConstellationCost(node);
                const currency = node.currency === 'shards67' ? 'shards67' : 'tokens';
                const balance = currency === 'shards67' ? st.prestige.shards67 : st.prestige.tokens;
                const canBuy = !maxed && reqOk && balance >= cost;

                return `
                    <div class="const-node ${maxed ? 'maxed' : ''} ${reqOk ? '' : 'locked'}">
                        <div class="card-title-row" style="justify-content:space-between;">
                            <span class="card-title-row">${icon(node.iconName || 'star', 16)} <span class="card-title">${escapeHtml(node.name)}</span></span>
                            <span class="room-count-pill">${lvl}/${node.maxLevel}</span>
                        </div>
                        <div class="card-desc">${escapeHtml(node.desc)}</div>
                        ${maxed
                            ? `<span class="status-pill ok">${icon('check', 11)} MÁXIMO</span>`
                            : `<button class="btn-neon-action buy-const-btn" data-node-id="${node.id}" ${canBuy ? '' : 'disabled'} type="button">${reqOk ? `MEJORAR (${cost} ${currency === 'shards67' ? 'F67' : 'TK'})` : 'NODO PREVIO REQ.'}</button>`
                        }
                    </div>
                `;
            }).join('');

            constGrid.querySelectorAll('.buy-const-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-node-id');
                    const res = HS.buyConstellationNode(id);
                    if (res === true || (res && res.ok)) {
                        if (window.AudioSys) window.AudioSys.playFanfare();
                        showToast('Nodo de Constelación iluminado.', 'star');
                        renderPrestigeSection();
                        updateHUD();
                    } else if (window.AudioSys) {
                        window.AudioSys.playError();
                    }
                });
            });
        }

        // Automatizadores
        const autoPanel = $('automators-panel');
        if (autoPanel) {
            autoPanel.innerHTML = AUTOMATORS_META.map((a) => {
                const unlocked = HS.getConstellationLevel(a.nodeId) > 0;
                const enabled = !!(st.prestige.automatorsEnabled && st.prestige.automatorsEnabled[a.key]);
                return `
                    <div class="ps1-card ${unlocked && enabled ? 'card-bought' : ''}">
                        <div class="card-title-row" style="justify-content:space-between;">
                            <span class="card-title">${escapeHtml(a.name)}</span>
                            <span class="status-pill ${unlocked ? (enabled ? 'ok' : 'locked') : 'locked'}">${unlocked ? (enabled ? 'ACTIVO' : 'PAUSA') : 'BLOQUEADO'}</span>
                        </div>
                        <div class="card-desc">${escapeHtml(a.desc)}</div>
                        <button class="btn-neon-secondary toggle-auto-btn" data-auto-key="${a.key}" ${unlocked ? '' : 'disabled'} style="margin-top:8px;" type="button">
                            ${unlocked ? (enabled ? 'DESACTIVAR' : 'ACTIVAR') : 'DESBLOQUEA EN CONSTELACIÓN'}
                        </button>
                    </div>
                `;
            }).join('');

            autoPanel.querySelectorAll('.toggle-auto-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const key = btn.getAttribute('data-auto-key');
                    HS.toggleAutomator(key);
                    if (window.AudioSys) window.AudioSys.playMenuClick();
                    renderPrestigeSection();
                });
            });
        }

        // Mercado Negro (Run 2+)
        const bmPanel = $('black-market-panel');
        if (bmPanel) {
            const bmUnlocked = st.prestige.run >= 2 || st.prestige.blackMarketUnlocked;
            if (!bmUnlocked) {
                bmPanel.innerHTML = `<div class="ps1-card" style="grid-column:1/-1;"><div class="card-desc">Asciende al menos una vez (Run 2+) para abrir el Mercado Negro Dimensional con Fragmentos 67.</div></div>`;
            } else {
                bmPanel.innerHTML = HS.BLACK_MARKET_DEF.map((item) => {
                    const bought = !!(st.prestige.blackMarketItems && st.prestige.blackMarketItems[item.id]);
                    const canBuy = !bought && st.prestige.shards67 >= item.costShards;
                    return `
                        <div class="ps1-card ${bought ? 'card-bought' : ''}">
                            <div class="card-title-row">
                                ${icon(item.iconName || 'portal', 18)}
                                <span class="card-title">${escapeHtml(item.name)}</span>
                            </div>
                            <div class="card-desc">${escapeHtml(item.desc)}</div>
                            <div class="cost-chips"><span class="cost-chip tokens">${item.costShards} FRAGMENTOS 67</span></div>
                            ${bought
                                ? `<span class="status-pill ok">${icon('check', 11)} ADQUIRIDO</span>`
                                : `<button class="btn-neon-action buy-bm-btn" data-bm-id="${item.id}" ${canBuy ? '' : 'disabled'} type="button">COMPRAR</button>`
                            }
                        </div>
                    `;
                }).join('');

                bmPanel.querySelectorAll('.buy-bm-btn').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-bm-id');
                        const res = HS.buyBlackMarketItem(id);
                        if (res === true || (res && res.ok)) {
                            if (window.AudioSys) window.AudioSys.playFanfare();
                            showToast('Reliquia del Mercado Negro adquirida.', 'portal');
                            renderPrestigeSection();
                            updateHUD();
                        } else if (window.AudioSys) {
                            window.AudioSys.playError();
                        }
                    });
                });
            }
        }

        // Desafíos de Run
        const chalPanel = $('challenges-panel');
        if (chalPanel) {
            chalPanel.innerHTML = HS.CHALLENGES_DEF.map((ch) => {
                const completed = (st.prestige.completedChallenges || []).includes(ch.id);
                const isSelected = selectedChallengeId === ch.id;
                const isActive = st.prestige.activeChallenge === ch.id;
                return `
                    <div class="ps1-card ${completed ? 'card-bought' : ''} ${isSelected ? 'mg-highlight' : ''}">
                        <div class="card-title-row" style="justify-content:space-between;">
                            <span class="card-title-row">${icon(ch.iconName || 'skull', 16)} <span class="card-title">${escapeHtml(ch.name)}</span></span>
                            ${completed ? `<span class="status-pill ok">COMPLETADO</span>` : (isActive ? `<span class="status-pill ok">ACTIVO</span>` : '')}
                        </div>
                        <div class="card-desc">${escapeHtml(ch.desc)}</div>
                        <div class="card-desc" style="color:var(--neon-gold);margin-top:4px;">${escapeHtml(ch.rewardText)}</div>
                        <button class="btn-neon-secondary select-chal-btn" data-chal-id="${ch.id}" style="margin-top:8px;" type="button">
                            ${isSelected ? 'DESAFÍO SELECCIONADO (PRÓX. RUN)' : 'PREPARAR PARA PRÓXIMA ASCENSIÓN'}
                        </button>
                    </div>
                `;
            }).join('');

            chalPanel.querySelectorAll('.select-chal-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-chal-id');
                    selectedChallengeId = selectedChallengeId === id ? null : id;
                    if (window.AudioSys) window.AudioSys.playMenuClick();
                    renderPrestigeSection();
                });
            });
        }
    }

    // --- 7. DIARIO DE LORE Y FINALES ---
    function renderLoreSection() {
        const ST = window.HotelStory;
        if (!ST) return;

        const endingsGrid = $('endings-grid');
        if (endingsGrid) {
            endingsGrid.innerHTML = ST.getEndings().map((end) => `
                <div class="ps1-card ending-card ${end.unlocked ? 'card-bought' : 'lore-entry-card locked'}">
                    ${icon(end.iconName || 'crown', 26)}
                    <div class="card-title">${escapeHtml(end.unlocked ? end.title : 'Final Oculto')}</div>
                    <div class="card-desc">${escapeHtml(end.unlocked ? end.desc : end.unlockedHint)}</div>
                    ${end.unlocked ? `<div class="card-desc" style="color:var(--neon-gold);">${escapeHtml(end.bonusText)}</div>` : ''}
                </div>
            `).join('');
        }

        const loreList = $('lore-entries-list');
        if (loreList) {
            loreList.innerHTML = ST.getLoreEntries().map((entry) => `
                <div class="ps1-card lore-entry-card ${entry.unlocked ? '' : 'locked'}">
                    <div class="card-title-row" style="justify-content:space-between;">
                        <span class="card-title">#${escapeHtml(entry.num)} — ${escapeHtml(entry.unlocked ? entry.title : 'Archivo Sellado')}</span>
                        <span class="room-count-pill">CAP. ${entry.chapter}</span>
                    </div>
                    <div class="card-desc" style="margin-top:5px;">
                        ${escapeHtml(entry.unlocked ? entry.content : entry.secretHint)}
                    </div>
                    ${entry.unlocked ? `<div class="card-desc" style="color:var(--neon-cyan);margin-top:4px;">— ${escapeHtml(entry.author)}</div>` : ''}
                </div>
            `).join('');
        }
    }

    // --- 8. ESTADÍSTICAS Y LOGROS ---
    function renderStatsSection() {
        const HS = window.HotelState;
        const st = HS.getState();
        const stats = st.stats || {};

        const statsGrid = $('stats-grid');
        if (statsGrid) {
            const mins = Math.floor((stats.playTimeSec || 0) / 60);
            const secs = Math.floor((stats.playTimeSec || 0) % 60);
            const rows = [
                ['Tiempo Jugado', `${mins}m ${secs}s`],
                ['Ganancias Totales', `$${fmt(st.lifetimeEarnings)}`],
                ['Clics en Campana', fmt(stats.totalClicks || 0)],
                ['Combo Máximo', `${stats.maxCombo || 0}`],
                ['Tier Frenesí Máx.', `Tier ${stats.maxFrenzyTier || 0}`],
                ['Habitaciones Activas', fmt(HS.getTotalRooms())],
                ['Huéspedes Atendidos', fmt(stats.guestsServed || 0)],
                ['Crisis Superadas', fmt(stats.crisesDefeated || 0)],
                ['Victorias Arcade', fmt(stats.minigameWins || 0)],
                ['Expediciones Completas', fmt(stats.expeditionsCompleted || 0)],
                ['Reliquias Halladas', fmt(stats.relicsFound || 0)],
                ['Ascensiones', fmt(stats.prestigeCount || 0)]
            ];
            statsGrid.innerHTML = rows.map(([label, val]) => `
                <div class="stat-tile"><span>${escapeHtml(label)}</span><strong>${escapeHtml(val)}</strong></div>
            `).join('');
        }

        const achGrid = $('achievements-grid');
        if (achGrid) {
            achGrid.innerHTML = HS.ACHIEVEMENTS_DEF.map((ach) => {
                const unlocked = !!(st.achievements && st.achievements[ach.id]);
                return `
                    <div class="ps1-card ${unlocked ? 'card-bought' : 'lore-entry-card locked'}">
                        <div class="card-title-row">
                            ${icon(ach.iconName || 'star', 18)}
                            <span class="card-title">${escapeHtml(ach.name)}</span>
                        </div>
                        <div class="card-desc">${escapeHtml(ach.desc)}</div>
                    </div>
                `;
            }).join('');
        }
    }

    // --- 9. MEZCLADOR DE AUDIO ---
    function syncAudioSectionUI() {
        if (!window.AudioSys) return;
        const vols = window.AudioSys.getVolumes();
        const pairs = [
            ['vol-master', 'vol-master-val', vols.master],
            ['vol-music', 'vol-music-val', vols.music],
            ['vol-sfx', 'vol-sfx-val', vols.sfx],
            ['vol-voice', 'vol-voice-val', vols.voice]
        ];
        pairs.forEach(([sliderId, valId, v]) => {
            const pct = Math.round((v != null ? v : 0.8) * 100);
            const s = $(sliderId);
            const l = $(valId);
            if (s) s.value = String(pct);
            if (l) l.textContent = `${pct}%`;
        });

        const musicBtn = $('audio-music-toggle');
        if (musicBtn) {
            musicBtn.innerHTML = `${icon('music', 16)}<span>MÚSICA: ${vols.musicEnabled ? 'ACTIVA' : 'PAUSA'}</span>`;
        }
        const muteBtn = $('audio-mute-toggle');
        if (muteBtn) {
            muteBtn.innerHTML = `${icon(vols.muted ? 'mute' : 'unmute', 16)}<span>SONIDO: ${vols.muted ? 'SILENCIO' : 'ACTIVO'}</span>`;
        }
        const topMute = $('btn-mute');
        if (topMute) {
            topMute.innerHTML = icon(vols.muted ? 'mute' : 'unmute', 17);
            topMute.classList.toggle('active', !vols.muted);
        }
    }

    // =========================================================================
    // ACTUALIZACIÓN SUAVE DEL HUD Y CAPA MUSICAL
    // =========================================================================
    function updateHUD() {
        const HS = window.HotelState;
        const st = HS.getState();

        $('display-coins').textContent = `$${fmt(st.coins)}`;
        $('display-gps').textContent = `+${fmt(HS.getTotalGPS())}/s`;
        $('display-reputation').textContent = fmt(st.reputation);
        $('display-ectoplasm').textContent = fmt(st.ectoplasm);
        $('display-masterkeys').textContent = fmt(st.masterKeys);
        $('display-tokens').textContent = fmt(st.prestige.tokens);

        const luckEl = $('luck-indicator');
        if (luckEl) {
            const valEl = luckEl.querySelector('.res-value');
            if (valEl) valEl.textContent = `x${HS.getLuckFactor().toFixed(2)}`;
        }

        // Reloj Día / Noche / Hora 67
        const clock = HS.getDayClock();
        const clockEl = $('hud-day-clock');
        const phaseInfo = PHASE_META[clock.phase] || PHASE_META.morning;
        if (clockEl) {
            clockEl.className = `hud-day-clock phase-${clock.phase}`;
        }
        $('clock-day').textContent = `DÍA ${clock.day}`;
        $('clock-phase-label').textContent = phaseInfo.label;
        const phaseIconEl = $('clock-phase-icon');
        if (phaseIconEl && phaseIconEl.getAttribute('data-phase') !== clock.phase) {
            phaseIconEl.setAttribute('data-phase', clock.phase);
            phaseIconEl.innerHTML = icon(phaseInfo.icon, 15);
        }
        $('clock-progress-fill').style.width = `${Math.round((clock.progress || 0) * 100)}%`;

        // Frenesí y Combo
        const frenzy = HS.getFrenzyState();
        const feverEl = $('fever-meter');
        const frenzyBadge = $('frenzy-badge');
        if (feverEl) feverEl.classList.toggle('is-frenzy', !!frenzy.active);
        if (frenzyBadge) frenzyBadge.classList.toggle('hidden', !frenzy.active);
        $('frenzy-tier-badge').textContent = `TIER ${frenzy.tier} · x${frenzy.multiplier}`;
        const rawBellYield = HS.getClickYield(false);
        const bellYieldVal = rawBellYield && typeof rawBellYield === 'object' ? rawBellYield.value : rawBellYield;
        $('bell-yield-preview').textContent = `+$${fmt(bellYieldVal)} / clic`;
        const comboPct = Math.min(100, (frenzy.combo / 67) * 100);
        $('combo-fill').style.width = `${comboPct.toFixed(1)}%`;
        $('combo-label').textContent = frenzy.active
            ? `FRENESÍ x${frenzy.multiplier} (${Math.max(0, ((frenzy.endsAt - Date.now()) / 1000)).toFixed(1)}s)`
            : `COMBO ${frenzy.combo} / 67`;

        // Tracker de Misión
        if (window.HotelStory) {
            const obj = window.HotelStory.getCurrentObjective();
            if (obj) {
                $('mission-chapter-badge').textContent = `CAP. ${obj.chapterRoman || obj.chapter}`;
                $('mission-text').textContent = obj.allDone ? 'Campaña completada — Explora NG+ y Finales' : obj.title;
                const pct = Math.min(100, Math.round((obj.progress || 0) * 100));
                $('mission-progress-fill').style.width = `${pct}%`;
                $('mission-progress-text').textContent = obj.allDone ? 'MAX' : `${fmt(obj.current)} / ${fmt(obj.target)}`;
                const claimBtn = $('mission-claim-btn');
                if (claimBtn) claimBtn.classList.toggle('hidden', !obj.completed || obj.allDone);
            }
        }

        // Crisis en tiempo real
        updateCrisisOverlay();

        // Badges del Dock
        updateDockBadges();
    }

    function updateCrisisOverlay() {
        const overlay = $('crisis-overlay');
        if (!overlay || !window.HotelStage) return;
        const crisis = window.HotelStage.getActiveCrisis();
        if (!crisis) {
            overlay.classList.add('hidden');
            return;
        }
        overlay.classList.remove('hidden');
        $('crisis-title').textContent = crisis.title || 'ALERTA DE CRISIS';
        $('crisis-desc').textContent = crisis.desc || 'Contén la anomalía rápidamente.';
        const timePct = Math.max(0, Math.min(100, ((crisis.timeLeft || 0) / Math.max(1, crisis.duration || 1)) * 100));
        const progPct = Math.max(0, Math.min(100, ((crisis.progress || 0) / Math.max(1, crisis.target || 1)) * 100));
        $('crisis-timer-fill').style.width = `${timePct.toFixed(1)}%`;
        $('crisis-progress-fill').style.width = `${progPct.toFixed(1)}%`;
        $('crisis-progress-text').textContent = `${crisis.progress || 0} / ${crisis.target || 1}`;
    }

    function updateDockBadges() {
        const HS = window.HotelState;
        const st = HS.getState();

        const affordableRooms = HS.BUILDINGS_DEF.filter((b) => st.coins >= HS.getBuildingCost(b, 1)).length;
        setBadge('rooms', affordableRooms);

        const affordableUpgrades = HS.SKILLS_DEF.filter((sk) => !st.skillsUnlocked[sk.id]
            && st.coins >= (sk.cost || 0) && st.reputation >= (sk.costRep || 0) && st.ectoplasm >= (sk.costEcto || 0)).length;
        setBadge('upgrades', affordableUpgrades);

        const hasExpEvent = window.HotelExpeditions && window.HotelExpeditions.getActiveEvent() ? 1 : 0;
        setBadge('expeditions', hasExpEvent);

        const pendingTk = HS.getPendingPrestigeTokens();
        setBadge('prestige', pendingTk > 0 ? pendingTk : 0);
    }

    function setBadge(key, count) {
        const el = $(`badge-${key}`);
        if (!el) return;
        if (count > 0) {
            el.textContent = count > 99 ? '99+' : String(count);
            el.classList.remove('hidden');
        } else {
            el.classList.add('hidden');
        }
    }

    function syncAdaptiveMusic() {
        if (!gameStarted || !window.AudioSys || !window.HotelState) return;
        const frenzy = window.HotelState.getFrenzyState();
        const crisis = window.HotelStage && window.HotelStage.getActiveCrisis();
        const clock = window.HotelState.getDayClock();

        let desired = 'day';
        if (frenzy && frenzy.active) {
            desired = 'frenzy';
        } else if (crisis) {
            desired = 'crisis';
        } else if (clock.phase === 'night' || clock.phase === 'cosmic67') {
            desired = 'night';
        }

        if (desired !== currentMusicLayer) {
            currentMusicLayer = desired;
            window.AudioSys.setMusicLayer(desired);
        }
    }

    // =========================================================================
    // ACCIÓN DE CAMPANA (BOTÓN Y CANVAS)
    // =========================================================================
    function handleBellClick(clientX, clientY) {
        const HS = window.HotelState;
        const res = HS.registerBellClick();
        if (!res) return;

        const btn = $('main-bell-btn');
        if (btn) {
            btn.classList.add('bell-pressed');
            setTimeout(() => btn.classList.remove('bell-pressed'), 90);
        }

        const x = typeof clientX === 'number' ? clientX : window.innerWidth * 0.5;
        const y = typeof clientY === 'number' ? clientY : window.innerHeight * 0.55;

        const gained = res.value != null ? res.value : (res.coins || 0);
        const combo = (res.frenzy && res.frenzy.combo) || res.combo || 1;
        const mult = (res.frenzy && res.frenzy.multiplier) || res.multiplier || 1;

        if (window.AudioSys) {
            window.AudioSys.playBell(combo);
            if (res.isCrit) window.AudioSys.playCrit();
            if (res.frenzyTriggered) window.AudioSys.playSfx('frenzy_start');
        }

        if (window.HotelStage) {
            window.HotelStage.pulseBell(res.isCrit ? '#ff3e9d' : '#ffd166', !!res.isCrit);
            window.HotelStage.spawnFlyingCoins(x, y, res.isCrit ? 6 : 3);
        }

        const label = res.isCrit ? `CRIT +$${fmt(gained)}!` : `+$${fmt(gained)}`;
        spawnFloatingText(x, y - 18, label, res.isCrit ? '#ff3e9d' : '#ffd166');

        if (res.frenzyTriggered) {
            showToast(`FRENESÍ 67 ACTIVADO (x${mult})!`, 'bolt');
            if (window.HotelStory) setMascotSpeech(window.HotelStory.getMascotLine('frenzy'), 'excited');
        }

        drawerDirty = true;
    }

    // =========================================================================
    // EVENTOS CUSTOM h67:*
    // =========================================================================
    function bindCustomEvents() {
        window.addEventListener('h67:story-trigger', (e) => {
            const d = e.detail || {};
            if (!d.sceneId) return;
            if (gameStarted) {
                openRpgScene(d.sceneId);
            } else if (!pendingScenes.includes(d.sceneId)) {
                pendingScenes.push(d.sceneId);
                updateEventAlertBtn();
            }
        });

        window.addEventListener('h67:chapter-transition', (e) => {
            const d = e.detail || {};
            showChapterOverlay(d.chapter, d.title, d.subtitle);
        });

        window.addEventListener('h67:crisis-start', (e) => {
            const d = e.detail || {};
            if (window.AudioSys) window.AudioSys.playSfx('crisis_alarm');
            showToast(`CRISIS: ${d.title || 'Anomalía en el vestíbulo'}`, 'crisis');
            if (window.HotelStory) setMascotSpeech(window.HotelStory.getMascotLine('crisis'), 'surprised');
            updateCrisisOverlay();
        });

        window.addEventListener('h67:crisis-end', (e) => {
            const d = e.detail || {};
            if (d.success) {
                if (window.AudioSys) window.AudioSys.playSfx('crisis_clear');
                showToast('Crisis contenida. Recompensas acreditadas.', 'check');
            } else {
                if (window.AudioSys) window.AudioSys.playError();
                showToast('La crisis expiró. El vestíbulo sufrió caos temporal.', 'crisis');
            }
            updateCrisisOverlay();
            drawerDirty = true;
        });

        window.addEventListener('h67:milestone', (e) => {
            const d = e.detail || {};
            if (window.AudioSys) window.AudioSys.playFanfare();
            showToast(`Hito ${d.milestone} en ${d.roomName || d.roomId}!`, 'star');
            drawerDirty = true;
        });

        window.addEventListener('h67:checkin-served', (e) => {
            const d = e.detail || {};
            if (window.AudioSys) window.AudioSys.playSfx('checkin_ok');
            if (d.perfect) showToast(`Check-in perfecto! +$${fmt(d.rewardCoins || 0)}`, 'reputation');
            drawerDirty = true;
        });

        window.addEventListener('h67:relic-found', (e) => {
            const d = e.detail || {};
            if (window.AudioSys) window.AudioSys.playSfx('relic_found');
            const name = d.relic && d.relic.name ? d.relic.name : 'Reliquia Dimensional';
            showToast(d.isDuplicate ? `Reliquia repetida (${name}) convertida en recursos.` : `Nueva reliquia: ${name}!`, 'relic');
            drawerDirty = true;
        });

        window.addEventListener('h67:prestige', (e) => {
            const d = e.detail || {};
            showToast(`Ascensión a Run #${d.run}! +${fmt(d.tokensGained)} TK · +${fmt(d.shardsGained)} F67`, 'prestige');
            selectedChallengeId = null;
            drawerDirty = true;
            updateHUD();
        });

        window.addEventListener('h67:floating-text', (e) => {
            const d = e.detail || {};
            spawnFloatingText(d.x || window.innerWidth * 0.5, d.y || window.innerHeight * 0.5, d.text || '', d.color || '#ffd166');
        });

        window.addEventListener('h67:state-changed', () => {
            drawerDirty = true;
            updateEventAlertBtn();
        });
    }

    // =========================================================================
    // ENLACE DE CONTROLES DOM
    // =========================================================================
    function bindDOMControls() {
        // Inicio del juego
        const startBtn = $('start-game-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                gameStarted = true;
                if (window.AudioSys) {
                    window.AudioSys.unlock();
                    window.AudioSys.playSfx('bell_hit');
                }
                const screen = $('start-screen');
                if (screen) {
                    screen.classList.add('fade-out');
                    setTimeout(() => screen.classList.add('hidden'), 460);
                }
                syncAdaptiveMusic();
                if (window.HotelStory) {
                    const triggers = window.HotelStory.checkTriggers();
                    if (!triggers && pendingScenes.length > 0) {
                        openRpgScene(pendingScenes.shift());
                    }
                }
            });
        }

        // Campana principal
        const bellBtn = $('main-bell-btn');
        if (bellBtn) {
            bellBtn.addEventListener('click', (e) => {
                handleBellClick(e.clientX || window.innerWidth * 0.5, e.clientY || window.innerHeight * 0.72);
            });
        }

        // Botones del Dock
        document.querySelectorAll('.dock-btn[data-drawer]').forEach((btn) => {
            btn.addEventListener('click', () => {
                openDrawer(btn.getAttribute('data-drawer'));
            });
        });

        // Cierre del Cajón
        $('drawer-close-btn').addEventListener('click', closeDrawer);
        $('drawer-backdrop').addEventListener('click', closeDrawer);

        // Multiplicadores de compra
        document.querySelectorAll('.mult-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const raw = btn.getAttribute('data-mult');
                const val = raw === 'max' ? 'max' : parseInt(raw, 10);
                window.HotelState.runtime.buyMultiplier = val;
                window.HotelState.getState().uiPrefs.buyMultiplier = val;
                if (window.AudioSys) window.AudioSys.playHover();
                renderRoomsSection();
            });
        });

        // Mejora de campana
        $('buy-click-btn').addEventListener('click', () => {
            const res = window.HotelState.buyClickUpgrade();
            if (res === true || (res && res.ok)) {
                if (window.AudioSys) window.AudioSys.playBuy();
                renderRoomsSection();
                updateHUD();
            } else if (window.AudioSys) {
                window.AudioSys.playError();
            }
        });

        // Reclamar misión
        $('mission-claim-btn').addEventListener('click', () => {
            if (!window.HotelStory) return;
            const res = window.HotelStory.claimCurrentObjective();
            if (res && res.ok) {
                if (window.AudioSys) window.AudioSys.playFanfare();
                showToast(`Objetivo completado: ${res.rewardText || 'Recompensa recibida'}`, 'check');
                window.HotelStory.checkTriggers();
                drawerDirty = true;
                updateHUD();
            }
        });

        // Botón de alerta de evento
        $('event-alert-btn').addEventListener('click', () => {
            if (pendingScenes.length > 0) {
                openRpgScene(pendingScenes.shift());
            } else if (window.HotelExpeditions && window.HotelExpeditions.getActiveEvent()) {
                openDrawer('expeditions');
            }
        });

        // Controles consola top-right
        $('btn-audio-mixer').addEventListener('click', () => openDrawer('audio'));
        $('btn-mute').addEventListener('click', () => {
            if (!window.AudioSys) return;
            window.AudioSys.toggleMute();
            syncAudioSectionUI();
        });
        $('btn-crt').addEventListener('click', () => {
            const on = document.body.classList.toggle('crt-enabled');
            $('btn-crt').classList.toggle('active', on);
            window.HotelState.getState().uiPrefs.crtEnabled = on;
            window.HotelState.save();
            if (window.AudioSys) window.AudioSys.playMenuClick();
        });
        $('btn-save-menu').addEventListener('click', openSaveModal);

        // Mascota toggle
        $('mascot-toggle-btn').addEventListener('click', () => {
            const w = $('mascot-widget');
            const minimized = w.classList.toggle('minimized');
            window.HotelState.getState().uiPrefs.mascotMinimized = minimized;
            if (!minimized && window.HotelStory) {
                setMascotSpeech(window.HotelStory.getMascotLine('idle'), 'happy');
            }
            if (window.AudioSys) window.AudioSys.playHover();
        });

        // Crisis action button
        $('crisis-action-btn').addEventListener('click', () => {
            if (window.HotelStage) {
                window.HotelStage.clickCrisisAction();
                if (window.AudioSys) window.AudioSys.playSfx('bell_hit', { pitch: 1.25 });
                updateCrisisOverlay();
            }
        });

        // RPG next button
        $('rpg-next-btn').addEventListener('click', advanceRpgScene);

        // Botón de Ascensión Prestigio
        $('trigger-prestige-btn').addEventListener('click', () => {
            const HS = window.HotelState;
            const tk = HS.getPendingPrestigeTokens();
            const sh = HS.getPendingShards67();
            if (tk <= 0) return;
            const chalText = selectedChallengeId ? ` Activarás el desafío seleccionado.` : '';
            openConfirmModal(
                'ASCENDER AL HIPERESPACIO 67',
                `Reiniciarás habitaciones y monedas de esta Run para ganar +${fmt(tk)} Tokens de Gerencia y +${fmt(sh)} Fragmentos 67.${chalText}`,
                () => {
                    closeDrawer();
                    if (window.AudioSys) window.AudioSys.playSfx('hyperspace_warp');
                    if (window.HotelStage && typeof window.HotelStage.playHyperspaceCinematic === 'function') {
                        window.HotelStage.playHyperspaceCinematic(() => {
                            HS.executePrestige(selectedChallengeId);
                            drawerDirty = true;
                            updateHUD();
                        });
                    } else {
                        HS.executePrestige(selectedChallengeId);
                        drawerDirty = true;
                        updateHUD();
                    }
                }
            );
        });

        // Confirm modal buttons
        $('confirm-no').addEventListener('click', closeConfirmModal);
        $('confirm-yes').addEventListener('click', () => {
            const fn = confirmCallback;
            closeConfirmModal();
            if (typeof fn === 'function') fn();
        });

        // Save modal buttons
        $('save-close-btn').addEventListener('click', closeSaveModal);
        $('save-copy-btn').addEventListener('click', () => {
            const area = $('save-code-area');
            if (!area) return;
            area.select();
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(area.value).catch(() => {});
            }
            showToast('Código de guardado copiado.', 'save');
            if (window.AudioSys) window.AudioSys.playBuy();
        });
        $('save-import-btn').addEventListener('click', () => {
            const code = ($('save-code-area').value || '').trim();
            if (!code) return;
            try {
                window.HotelState.importSave(code);
                showToast('Partida importada con éxito.', 'check');
                closeSaveModal();
                drawerDirty = true;
                updateHUD();
            } catch (err) {
                showToast('Código de guardado inválido.', 'crisis');
                if (window.AudioSys) window.AudioSys.playError();
            }
        });
        $('save-reset-btn').addEventListener('click', () => {
            openConfirmModal(
                'BORRAR TODA LA PARTIDA',
                'Esta acción reiniciará por completo tu progreso en Hotel 67. ¿Estás seguro?',
                () => {
                    window.HotelState.hardReset();
                    closeSaveModal();
                    showToast('Partida reiniciada desde cero.', 'skull');
                    drawerDirty = true;
                    updateHUD();
                }
            );
        });

        // Sliders de Audio
        const bindSlider = (sliderId, valId, prop) => {
            const el = $(sliderId);
            if (!el) return;
            el.addEventListener('input', () => {
                const pct = parseInt(el.value, 10);
                $(valId).textContent = `${pct}%`;
                if (window.AudioSys) window.AudioSys.setVolumes({ [prop]: pct / 100 });
            });
        };
        bindSlider('vol-master', 'vol-master-val', 'master');
        bindSlider('vol-music', 'vol-music-val', 'music');
        bindSlider('vol-sfx', 'vol-sfx-val', 'sfx');
        bindSlider('vol-voice', 'vol-voice-val', 'voice');

        $('audio-music-toggle').addEventListener('click', () => {
            if (!window.AudioSys) return;
            window.AudioSys.toggleMusic();
            syncAudioSectionUI();
        });
        $('audio-mute-toggle').addEventListener('click', () => {
            if (!window.AudioSys) return;
            window.AudioSys.toggleMute();
            syncAudioSectionUI();
        });
        $('audio-test-sfx-btn').addEventListener('click', () => {
            if (!window.AudioSys) return;
            window.AudioSys.unlock();
            window.AudioSys.playSfx('milestone_fanfare');
        });

        // Atajo teclado ESC para cerrar cajón o modales
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (!$('confirm-modal').classList.contains('hidden')) closeConfirmModal();
                else if (!$('save-modal').classList.contains('hidden')) closeSaveModal();
                else if (activeDrawer) closeDrawer();
            }
        });
    }

    // =========================================================================
    // BUCLE PRINCIPAL (requestAnimationFrame)
    // =========================================================================
    function mainLoop(now) {
        const dt = Math.min(0.1, Math.max(0.001, (now - lastFrameTs) / 1000));
        lastFrameTs = now;

        const HS = window.HotelState;
        HS.tick(dt);
        if (window.HotelExpeditions) window.HotelExpeditions.tick(dt);
        if (window.HotelMinigames) window.HotelMinigames.tick(dt);

        const st = HS.getState();
        const frenzy = HS.getFrenzyState();
        const viewState = {
            dayClock: HS.getDayClock(),
            frenzy,
            isFrenzy: !!frenzy.active,
            totalRooms: HS.getTotalRooms(),
            chapter: (st.story && st.story.chapter) || 1,
            hasModalOpen: hasBlockingModal(),
            activeCrisis: window.HotelStage ? window.HotelStage.getActiveCrisis() : null
        };

        if (window.HotelStage) {
            window.HotelStage.render(dt, viewState);
        }

        syncAdaptiveMusic();

        hudAccum += dt;
        if (hudAccum >= 0.1) {
            hudAccum = 0;
            updateHUD();
        }

        drawerAccum += dt;
        if (drawerAccum >= 0.45 && activeDrawer) {
            drawerAccum = 0;
            if (activeDrawer === 'expeditions' || activeDrawer === 'rooms' || activeDrawer === 'prestige' || activeDrawer === 'stats') {
                drawerDirty = true;
            }
            renderActiveDrawer(false);
        }

        storyCheckAccum += dt;
        if (gameStarted && storyCheckAccum >= 2.0) {
            storyCheckAccum = 0;
            if (window.HotelStory) window.HotelStory.checkTriggers();
        }

        mascotTimer += dt;
        if (gameStarted && mascotTimer >= 22) {
            mascotTimer = 0;
            if (window.HotelStory && !$('mascot-widget').classList.contains('minimized')) {
                setMascotSpeech(window.HotelStory.getMascotLine('idle'), 'happy');
            }
        }

        requestAnimationFrame(mainLoop);
    }

    // =========================================================================
    // ARRANQUE DEL SISTEMA
    // =========================================================================
    function boot() {
        hydrateStaticIcons();

        if (window.AudioSys) window.AudioSys.init();

        const loadRes = window.HotelState.load();
        const st = window.HotelState.getState();

        // Sincronizar preferencias guardadas
        if (window.AudioSys && st.audioSettings) {
            window.AudioSys.setVolumes(st.audioSettings);
        }
        const crtOn = st.uiPrefs ? st.uiPrefs.crtEnabled !== false : true;
        document.body.classList.toggle('crt-enabled', crtOn);
        const crtBtn = $('btn-crt');
        if (crtBtn) crtBtn.classList.toggle('active', crtOn);
        if (st.uiPrefs && st.uiPrefs.mascotMinimized) {
            $('mascot-widget').classList.add('minimized');
        }
        if (st.uiPrefs && st.uiPrefs.buyMultiplier) {
            window.HotelState.runtime.buyMultiplier = st.uiPrefs.buyMultiplier;
        }

        if (window.HotelStory) {
            window.HotelStory.init();
            setMascotSpeech(window.HotelStory.getMascotLine('idle'), 'happy');
        }
        if (window.HotelExpeditions) {
            window.HotelExpeditions.init();
        }
        if (window.HotelMinigames) {
            window.HotelMinigames.init({
                onToast: (msg) => showToast(msg, 'minigames'),
                onWin: () => {
                    drawerDirty = true;
                    updateHUD();
                }
            });
        }
        if (window.HotelStage) {
            window.HotelStage.init({
                onBellClick: (x, y) => handleBellClick(x, y),
                onBonusClick: (x, y) => {
                    const gps = window.HotelState.getTotalGPS();
                    const reward = Math.max(75, Math.round(gps * 18 + 75));
                    window.HotelState.addResource('coins', reward);
                    window.HotelState.addResource('ectoplasm', 3);
                    window.HotelState.getState().stats.orbsCollected += 1;
                    if (window.AudioSys) window.AudioSys.playOrb();
                    spawnFloatingText(x, y, `+$${fmt(reward)} · +3 ECTO`, '#38e8ff');
                    drawerDirty = true;
                },
                onHotspotClick: (action) => {
                    if (action === 'bell') {
                        handleBellClick(window.innerWidth * 0.5, window.innerHeight * 0.52);
                    } else if (action === 'pipes') {
                        openDrawer('minigames', 'pipes');
                    } else if (DRAWER_META[action]) {
                        openDrawer(action);
                    }
                },
                onCheckinServed: () => {
                    drawerDirty = true;
                },
                onCheckinMissed: () => {
                    if (window.AudioSys) window.AudioSys.playSfx('checkin_miss');
                }
            });
        }

        bindCustomEvents();
        bindDOMControls();
        syncAudioSectionUI();
        updateHUD();

        if (loadRes && loadRes.migratedFromV1) {
            showToast('Partida v1 migrada a Hotel 67 v2 con éxito.', 'star');
        } else if (loadRes && loadRes.offlineEarnings > 0) {
            const ectoMsg = loadRes.offlineEctoplasm > 0 ? ` y +${fmt(loadRes.offlineEctoplasm)} ECTO` : '';
            showToast(`Ganancias offline: +$${fmt(loadRes.offlineEarnings)}${ectoMsg}`, 'coin');
        }

        lastFrameTs = performance.now();
        requestAnimationFrame(mainLoop);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
