// Motor Económico, Estado, Persistencia y Fórmulas de Hotel 67
window.HotelState = (function () {
    const SAVE_KEY = 'hotel67_flash_ps1_save_v1';

    const BUILDINGS_DEF = [
        { id: 'suite_ghost', name: 'Suite Fantasma Estándar', baseCost: 15, baseIncome: 0.2, icon: '👻', desc: 'Un fantasma victoriano que paga puntual su renta.' },
        { id: 'raccoon_vip', name: 'Cueva VIP para Mapaches', baseCost: 100, baseIncome: 1.5, icon: '🦝', desc: 'Mapaches ejecutivos con corbatas diminutas.' },
        { id: 'plumbing_bar', name: 'Bar de Plomería Ficticia', baseCost: 1100, baseIncome: 11, icon: '🍸', desc: 'Cócteles servidos en tuberías de cobre retro.' },
        { id: 'chaos_spa', name: 'Spa de Caos Térmico', baseCost: 12000, baseIncome: 67, icon: '♨️', desc: 'Aguas termales con vapor de neón.' },
        { id: 'spiced_rest', name: 'Restaurante de 67 Especias', baseCost: 130000, baseIncome: 410, icon: '🍲', desc: 'Buffet tan picante que genera dividendos.' },
        { id: 'arcade_dungeon', name: 'Mazmorra Arcade PS1', baseCost: 1400000, baseIncome: 2400, icon: '🕹️', desc: 'Gabinetes low-poly embrujados que tragan fichas.' },
        { id: 'grandpa_lab', name: 'Laboratorio de Don 67', baseCost: 15000000, baseIncome: 14500, icon: '🧪', desc: 'Matraces fluorescentes de alquimia hotelera.' },
        { id: 'alien_obs', name: 'Observatorio Alienígena', baseCost: 160000000, baseIncome: 89000, icon: '🔭', desc: 'Turistas de Andrómeda pagando en antimateria.' },
        { id: 'dimension_67', name: 'Habitación Dimensional 67', baseCost: 2000000000, baseIncome: 580000, icon: '🌀', desc: 'Portal infinito donde llueven monedas.' },
        { id: 'multiverse', name: 'Franquicia Multiversal 67', baseCost: 35000000000, baseIncome: 4200000, icon: '🌌', desc: 'Un Hotel 67 en cada una de las 67 realidades.' }
    ];

    const SKILLS_DEF = [
        { id: 'sk_bell_rad', category: 'click', name: 'Campana de Bronce Radioactiva', cost: 100, desc: '+67% a las ganancias por clic.' },
        { id: 'sk_raccoon_clerk', category: 'click', name: 'Protocolo Recepción Mapache', cost: 400, desc: 'Skins el mapache toca la campana 1 vez/segundo.' },
        { id: 'sk_clover67', category: 'luck', name: 'Trébol Mutante de 67 Hojas', cost: 1200, desc: 'Duplica tu Suerte (2.0x) y probabilidad de Crítico.' },
        { id: 'sk_schrodinger', category: 'passive', name: 'Plomería Cuántica de Schrödinger', cost: 5000, desc: '+67% a los ingresos pasivos de todas las habitaciones.' },
        { id: 'sk_buffet67', category: 'passive', name: 'Buffet con 67 Especias', cost: 25000, desc: 'Suite Fantasma y Cueva Mapache producen x6.7.' },
        { id: 'sk_slot_magnet', category: 'luck', name: 'Imán de Tragamonedas', cost: 100000, desc: '+30% de suerte en el Casino 67.' },
        { id: 'sk_frenzy_plus', category: 'click', name: 'Frenesí Extendido', cost: 500000, desc: 'El Frenesí dura 12s y multiplica x100.' },
        { id: 'sk_cosmic_tip', category: 'luck', name: 'Propinas Cósmicas', cost: 2500000, desc: '6.7% por clic de cobrar 10 segundos de GPS.' },
        { id: 'sk_vortex67', category: 'passive', name: 'Vórtice Supremo 67', cost: 67000000, desc: 'Multiplica TODA la producción del hotel por x6.7.' }
    ];

    const VIPS_DEF = [
        { id: 'vip_rac', name: 'General Mapache "Lava-Tazas"', req: 0, bonusText: '+10% a ingresos de habitaciones', icon: '🦝', story: 'Exige que las copas se laven con refresco de lima. Mantiene el lobby impecable.' },
        { id: 'vip_bride', name: 'La Novia Fantasma del 67', req: 1000, bonusText: '+15% a ganancias por clic', icon: '👻', story: 'Lleva 140 años esperando en la suite 67 mientras disfruta cócteles neón.' },
        { id: 'vip_alien', name: 'Embajador Zorgon de Andrómeda', req: 50000, bonusText: '+20% a ingresos pasivos globales', icon: '👽', story: 'Evalúa si la Tierra será convertida en balneario galáctico.' },
        { id: 'vip_grandpa', name: 'Holograma de Don Sesenta y Siete', req: 1000000, bonusText: '+0.5x de Suerte permanente', icon: '👴', story: 'El fundador original. Escondió mapas estelares detrás del papel tapiz.' },
        { id: 'vip_cat', name: 'Gato Poligonal de 32 Bits', req: 50000000, bonusText: '+35% a toda la producción', icon: '🐱', story: 'Ronronea en baja resolución y atrae monedas perdidas entre dimensiones.' }
    ];

    const ACHIEVEMENTS_DEF = [
        { id: 'ach_first67', name: 'Fiebre del 67', desc: 'Alcanza un combo de 67 clics.', check: s => s.maxCombo >= 67 },
        { id: 'ach_100clicks', name: 'Dedos de Acero', desc: 'Realiza 100 clics en la campana.', check: s => s.totalClicks >= 100 },
        { id: 'ach_10rooms', name: 'Hotelero en Ascenso', desc: 'Posee 10 habitaciones en total.', check: s => totalBuildings(s) >= 10 },
        { id: 'ach_67rooms', name: 'Imperio 67', desc: 'Posee 67 habitaciones en total.', check: s => totalBuildings(s) >= 67 },
        { id: 'ach_million', name: 'Primer Millón Cósmico', desc: 'Acumula 1,000,000 $ históricos.', check: s => s.lifetimeEarnings >= 1e6 },
        { id: 'ach_gambler', name: 'Rey del Casino', desc: 'Gana 3 veces en minijuegos.', check: s => s.minigameWins >= 3 },
        { id: 'ach_prestige', name: 'Venta Intergaláctica', desc: 'Completa tu primer Prestigio.', check: s => s.prestigeCount >= 1 }
    ];

    function totalBuildings(s) {
        return Object.values(s.buildingCounts).reduce((a, b) => a + b, 0);
    }

    function createDefaultState() {
        const counts = {};
        BUILDINGS_DEF.forEach(b => { counts[b.id] = 0; });
        const skills = {};
        SKILLS_DEF.forEach(sk => { skills[sk.id] = false; });
        const achievements = {};
        ACHIEVEMENTS_DEF.forEach(a => { achievements[a.id] = false; });

        return {
            coins: 15,
            lifetimeEarnings: 15,
            prestigeTokens: 0,
            prestigeCount: 0,
            clickLevel: 0,
            totalClicks: 0,
            maxCombo: 0,
            minigameWins: 0,
            buildingCounts: counts,
            skillsUnlocked: skills,
            achievements: achievements,
            lastSavedAt: Date.now()
        };
    }

    let state = createDefaultState();
    let runtime = {
        buyMultiplier: 1,
        slotBet: 50,
        comboCount: 0,
        lastClickTs: 0,
        isFrenzy: false,
        frenzyEndTs: 0
    };

    function getPrestigeMultiplier() {
        return 1 + 0.67 * state.prestigeTokens;
    }

    function getAchievementBonus() {
        const unlocked = Object.values(state.achievements).filter(Boolean).length;
        return 1 + unlocked * 0.08;
    }

    function getLuckFactor() {
        let luck = 1.0;
        if (state.skillsUnlocked.sk_clover67) luck *= 2.0;
        if (state.lifetimeEarnings >= 1000000) luck += 0.5; // VIP Don 67
        return luck;
    }

    function getClickYield(rollCrit = false) {
        let base = (1 + 0.65 * state.clickLevel) * Math.pow(1.15, state.clickLevel);
        if (state.skillsUnlocked.sk_bell_rad) base *= 1.67;
        if (state.skillsUnlocked.sk_vortex67) base *= 6.7;
        if (state.lifetimeEarnings >= 1000) base *= 1.15; // VIP Novia Fantasma
        if (state.lifetimeEarnings >= 50000000) base *= 1.35; // VIP Gato 32-bit

        let isCrit = false;
        if (rollCrit) {
            isCrit = Math.random() < Math.min(0.67, 0.067 * getLuckFactor());
        }
        const critMult = isCrit ? 6.7 : 1.0;
        const frenzyMult = runtime.isFrenzy ? (state.skillsUnlocked.sk_frenzy_plus ? 100 : 67) : 1.0;

        return {
            value: base * getPrestigeMultiplier() * getAchievementBonus() * frenzyMult * critMult,
            isCrit
        };
    }

    function getClickUpgradeCost() {
        return Math.floor(10 * Math.pow(1.15, state.clickLevel));
    }

    function getBuildingCost(bDef, amount = 1) {
        const k = state.buildingCounts[bDef.id] || 0;
        const r = 1.15;
        if (amount <= 1) return Math.floor(bDef.baseCost * Math.pow(r, k));
        return Math.floor(bDef.baseCost * (Math.pow(r, k) * (Math.pow(r, amount) - 1)) / (r - 1));
    }

    function getMaxAffordable(bDef) {
        const k = state.buildingCounts[bDef.id] || 0;
        const r = 1.15;
        if (state.coins < getBuildingCost(bDef, 1)) return 0;
        const max = Math.floor(Math.log((state.coins * (r - 1)) / (bDef.baseCost * Math.pow(r, k)) + 1) / Math.log(r));
        return Math.max(1, max);
    }

    function getBuildingGPS(bDef) {
        const count = state.buildingCounts[bDef.id] || 0;
        let mult = 1.1; // VIP General Mapache (desbloqueado desde inicio)
        if (state.skillsUnlocked.sk_buffet67 && (bDef.id === 'suite_ghost' || bDef.id === 'raccoon_vip')) mult *= 6.7;
        if (state.skillsUnlocked.sk_schrodinger) mult *= 1.67;
        if (state.skillsUnlocked.sk_vortex67) mult *= 6.7;
        if (state.lifetimeEarnings >= 50000) mult *= 1.2; // VIP Embajador Zorgon
        if (state.lifetimeEarnings >= 50000000) mult *= 1.35; // VIP Gato 32-bit

        return count * bDef.baseIncome * mult * getPrestigeMultiplier() * getAchievementBonus();
    }

    function getTotalGPS() {
        return BUILDINGS_DEF.reduce((sum, b) => sum + getBuildingGPS(b), 0);
    }

    function getPendingPrestigeTokens() {
        if (state.lifetimeEarnings < 1e9) return 0; // 1 Billón para hacer alcanzable en sesión de 1-2h
        return Math.floor(67 * Math.pow(state.lifetimeEarnings / 1e9, 1 / 3));
    }

    function addCoins(amount) {
        if (!Number.isFinite(amount) || amount <= 0) return;
        state.coins += amount;
        state.lifetimeEarnings += amount;
    }

    function spendCoins(amount) {
        if (state.coins < amount) return false;
        state.coins -= amount;
        return true;
    }

    function checkAchievements() {
        const newlyUnlocked = [];
        ACHIEVEMENTS_DEF.forEach(a => {
            if (!state.achievements[a.id] && a.check(state)) {
                state.achievements[a.id] = true;
                newlyUnlocked.push(a);
            }
        });
        return newlyUnlocked;
    }

    function save() {
        state.lastSavedAt = Date.now();
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        } catch (err) {
            // Sandbox sin localStorage disponible
        }
    }

    function load() {
        let offlineEarnings = 0;
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                const def = createDefaultState();
                state = Object.assign(def, parsed);
                state.buildingCounts = Object.assign(def.buildingCounts, parsed.buildingCounts || {});
                state.skillsUnlocked = Object.assign(def.skillsUnlocked, parsed.skillsUnlocked || {});
                state.achievements = Object.assign(def.achievements, parsed.achievements || {});

                const elapsedSec = Math.min(28800, Math.max(0, (Date.now() - (state.lastSavedAt || Date.now())) / 1000));
                if (elapsedSec > 10) {
                    offlineEarnings = getTotalGPS() * elapsedSec * 0.5;
                    addCoins(offlineEarnings);
                }
            }
        } catch (err) {
            state = createDefaultState();
        }
        return offlineEarnings;
    }

    function exportSave() {
        state.lastSavedAt = Date.now();
        return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    }

    function importSave(encoded) {
        const json = decodeURIComponent(escape(atob(encoded.trim())));
        const parsed = JSON.parse(json);
        if (typeof parsed.coins !== 'number') throw new Error('Formato inválido');
        const def = createDefaultState();
        state = Object.assign(def, parsed);
        state.buildingCounts = Object.assign(def.buildingCounts, parsed.buildingCounts || {});
        state.skillsUnlocked = Object.assign(def.skillsUnlocked, parsed.skillsUnlocked || {});
        state.achievements = Object.assign(def.achievements, parsed.achievements || {});
        save();
    }

    function hardReset() {
        state = createDefaultState();
        runtime.comboCount = 0;
        runtime.isFrenzy = false;
        save();
    }

    function executePrestige() {
        const pending = getPendingPrestigeTokens();
        if (pending <= 0) return 0;
        state.prestigeTokens += pending;
        state.prestigeCount += 1;
        state.coins = 15;
        state.clickLevel = 0;
        BUILDINGS_DEF.forEach(b => { state.buildingCounts[b.id] = 0; });
        SKILLS_DEF.forEach(sk => { state.skillsUnlocked[sk.id] = false; });
        runtime.comboCount = 0;
        runtime.isFrenzy = false;
        save();
        return pending;
    }

    function formatNumber(num) {
        if (!Number.isFinite(num)) return '0';
        if (num < 1000) return num.toFixed(1);
        if (num < 1e6) return (num / 1e3).toFixed(2) + ' K';
        if (num < 1e9) return (num / 1e6).toFixed(2) + ' M';
        if (num < 1e12) return (num / 1e9).toFixed(2) + ' B';
        if (num < 1e15) return (num / 1e12).toFixed(2) + ' T';
        return (num / 1e15).toFixed(2) + ' Qa';
    }

    return {
        BUILDINGS_DEF,
        SKILLS_DEF,
        VIPS_DEF,
        ACHIEVEMENTS_DEF,
        getState: () => state,
        runtime,
        getPrestigeMultiplier,
        getAchievementBonus,
        getLuckFactor,
        getClickYield,
        getClickUpgradeCost,
        getBuildingCost,
        getMaxAffordable,
        getBuildingGPS,
        getTotalGPS,
        getPendingPrestigeTokens,
        addCoins,
        spendCoins,
        checkAchievements,
        save,
        load,
        exportSave,
        importSave,
        hardReset,
        executePrestige,
        formatNumber
    };
})();
