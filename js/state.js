// Motor Económico, Estado v2, Migración Segura, Prestigio y Fórmulas de Hotel 67: Caos y Corazón
window.HotelState = (function () {
    const SAVE_KEY_V1 = 'hotel67_flash_ps1_save_v1';
    const SAVE_KEY_V1_BACKUP = 'hotel67_flash_ps1_save_v1_backup';
    const SAVE_KEY_V2 = 'hotel67_flash_ps1_save_v2';

    const DAY_CYCLE_SEC = 180;
    const MILESTONES = [10, 25, 50, 67, 100];

    const MILESTONE_CONFIG = {
        10:  { mult: 2.0, rewards: { reputation: 10 } },
        25:  { mult: 2.0, rewards: { reputation: 25, ectoplasm: 5 } },
        50:  { mult: 3.0, rewards: { masterKeys: 1 } },
        67:  { mult: 6.7, rewards: { masterKeys: 2 } },
        100: { mult: 4.0, rewards: { shards67: 1 } }
    };

    const FRENZY_TIERS = [
        { tier: 0, minCombo: 0,  mult: 1,  label: 'Normal' },
        { tier: 1, minCombo: 15, mult: 4,  label: 'Calentando x4' },
        { tier: 2, minCombo: 30, mult: 8,  label: 'Ritmo 67 x8' },
        { tier: 3, minCombo: 45, mult: 18, label: 'Sobrecalentado x18' },
        { tier: 4, minCombo: 60, mult: 35, label: 'Caos Estelar x35' },
        { tier: 5, minCombo: 67, mult: 67, label: 'FRENESÍ 67 x67' }
    ];

    const BUILDINGS_DEF = [
        {
            id: 'suite_ghost',
            name: 'Suite Fantasma Estándar',
            baseCost: 18,
            exp: 1.18,
            baseIncome: 0.25,
            ectoplasmRate: 0.04,
            iconName: 'ghost',
            desc: 'Un fantasma victoriano que paga puntual su renta y destila ectoplasma suave.'
        },
        {
            id: 'raccoon_vip',
            name: 'Cueva VIP para Mapaches',
            baseCost: 140,
            exp: 1.19,
            baseIncome: 1.8,
            ectoplasmRate: 0,
            iconName: 'raccoon',
            desc: 'Mapaches ejecutivos con corbatas diminutas que negocian tarifas altas.'
        },
        {
            id: 'plumbing_bar',
            name: 'Bar de Plomería Ficticia',
            baseCost: 1650,
            exp: 1.20,
            baseIncome: 13,
            ectoplasmRate: 0,
            iconName: 'cocktail',
            desc: 'Cócteles servidos en tuberías de cobre retro con espuma luminiscente.'
        },
        {
            id: 'chaos_spa',
            name: 'Spa de Caos Térmico',
            baseCost: 22000,
            exp: 1.21,
            baseIncome: 82,
            ectoplasmRate: 0.12,
            iconName: 'spa',
            desc: 'Aguas termales con vapor de neón y remanentes espectrales.'
        },
        {
            id: 'spiced_rest',
            name: 'Restaurante de 67 Especias',
            baseCost: 310000,
            exp: 1.22,
            baseIncome: 520,
            ectoplasmRate: 0,
            iconName: 'spice',
            desc: 'Buffet tan picante que genera dividendos y prestigio culinario.'
        },
        {
            id: 'arcade_dungeon',
            name: 'Mazmorra Arcade PS1',
            baseCost: 4800000,
            exp: 1.23,
            baseIncome: 3400,
            ectoplasmRate: 0.45,
            iconName: 'arcade',
            desc: 'Gabinetes low-poly embrujados que tragan fichas y emiten estática astral.'
        },
        {
            id: 'grandpa_lab',
            name: 'Laboratorio de Don 67',
            baseCost: 75000000,
            exp: 1.24,
            baseIncome: 22000,
            ectoplasmRate: 1.8,
            iconName: 'flask',
            desc: 'Matraces fluorescentes de alquimia hotelera y destilación de ectoplasma.'
        },
        {
            id: 'alien_obs',
            name: 'Observatorio Alienígena',
            baseCost: 1350000000,
            exp: 1.25,
            baseIncome: 145000,
            ectoplasmRate: 6.5,
            iconName: 'telescope',
            desc: 'Turistas de Andrómeda pagando en antimateria y energía cósmica.'
        },
        {
            id: 'dimension_67',
            name: 'Habitación Dimensional 67',
            baseCost: 16000000000,
            exp: 1.26,
            baseIncome: 980000,
            ectoplasmRate: 24,
            iconName: 'portal',
            desc: 'Portal infinito donde llueven monedas y ectoplasma puro.'
        },
        {
            id: 'multiverse',
            name: 'Franquicia Multiversal 67',
            baseCost: 85000000000,
            exp: 1.28,
            baseIncome: 6700000,
            ectoplasmRate: 90,
            iconName: 'galaxy',
            desc: 'Un Hotel 67 en cada una de las 67 realidades convergentes.'
        }
    ];

    const SYNERGIES_DEF = [
        {
            id: 'syn_ghost_raccoon',
            name: 'Servicio de Habitación Espectral',
            iconName: 'ghost',
            reqRoomId: 'suite_ghost',
            reqCount: 15,
            targetRoomId: 'raccoon_vip',
            mult: 2.2,
            costCoins: 1800,
            costRep: 15,
            costEcto: 0,
            desc: '15 Suites Fantasma potencian las Cuevas VIP de Mapaches x2.2.'
        },
        {
            id: 'syn_raccoon_bar',
            name: 'Turnos Dobles en la Barra',
            iconName: 'raccoon',
            reqRoomId: 'raccoon_vip',
            reqCount: 25,
            targetRoomId: 'plumbing_bar',
            mult: 2.5,
            costCoins: 12000,
            costRep: 35,
            costEcto: 0,
            desc: '25 Cuevas VIP de Mapaches potencian el Bar de Plomería x2.5.'
        },
        {
            id: 'syn_bar_spa',
            name: 'Cócteles Termales de Cobre',
            iconName: 'cocktail',
            reqRoomId: 'plumbing_bar',
            reqCount: 25,
            targetRoomId: 'chaos_spa',
            mult: 2.5,
            costCoins: 95000,
            costRep: 60,
            costEcto: 0,
            desc: '25 Bares de Plomería potencian el Spa de Caos Térmico x2.5.'
        },
        {
            id: 'syn_spa_rest',
            name: 'Vapor de 67 Especias',
            iconName: 'spa',
            reqRoomId: 'chaos_spa',
            reqCount: 25,
            targetRoomId: 'spiced_rest',
            mult: 2.8,
            costCoins: 650000,
            costRep: 100,
            costEcto: 15,
            desc: '25 Spas de Caos Térmico potencian el Restaurante de 67 Especias x2.8.'
        },
        {
            id: 'syn_rest_arcade',
            name: 'Menús Gamer de Medianoche',
            iconName: 'spice',
            reqRoomId: 'spiced_rest',
            reqCount: 20,
            targetRoomId: 'arcade_dungeon',
            mult: 3.0,
            costCoins: 6500000,
            costRep: 160,
            costEcto: 40,
            desc: '20 Restaurantes de 67 Especias potencian la Mazmorra Arcade PS1 x3.0.'
        },
        {
            id: 'syn_arcade_lab',
            name: 'Chips Low-Poly Cuánticos',
            iconName: 'arcade',
            reqRoomId: 'arcade_dungeon',
            reqCount: 20,
            targetRoomId: 'grandpa_lab',
            mult: 3.2,
            costCoins: 85000000,
            costRep: 240,
            costEcto: 120,
            desc: '20 Mazmorras Arcade PS1 potencian el Laboratorio de Don 67 x3.2.'
        },
        {
            id: 'syn_lab_alien',
            name: 'Antenas de Alquimia Estelar',
            iconName: 'flask',
            reqRoomId: 'grandpa_lab',
            reqCount: 15,
            targetRoomId: 'alien_obs',
            mult: 3.5,
            costCoins: 1500000000,
            costRep: 350,
            costEcto: 350,
            desc: '15 Laboratorios de Don 67 potencian el Observatorio Alienígena x3.5.'
        },
        {
            id: 'syn_alien_dim',
            name: 'Triangulación de Andrómeda',
            iconName: 'telescope',
            reqRoomId: 'alien_obs',
            reqCount: 15,
            targetRoomId: 'dimension_67',
            mult: 4.0,
            costCoins: 22000000000,
            costRep: 500,
            costEcto: 900,
            desc: '15 Observatorios Alienígenas potencian la Habitación Dimensional 67 x4.0.'
        },
        {
            id: 'syn_dim_multi',
            name: 'Puente de 67 Realidades',
            iconName: 'portal',
            reqRoomId: 'dimension_67',
            reqCount: 10,
            targetRoomId: 'multiverse',
            mult: 4.5,
            costCoins: 150000000000,
            costRep: 750,
            costEcto: 2500,
            desc: '10 Habitaciones Dimensionales 67 potencian la Franquicia Multiversal x4.5.'
        },
        {
            id: 'syn_multi_ghost',
            name: 'Eco Retroactivo del Lobby',
            iconName: 'galaxy',
            reqRoomId: 'multiverse',
            reqCount: 10,
            targetRoomId: 'suite_ghost',
            mult: 67,
            costCoins: 450000000000,
            costRep: 1000,
            costEcto: 5000,
            desc: '10 Franquicias Multiversales multiplican las Suites Fantasma por x67.'
        }
    ];

    const SKILLS_DEF = [
        {
            id: 'sk_bell_rad',
            category: 'click',
            iconName: 'bell',
            name: 'Campana de Bronce Radioactiva',
            cost: 180,
            costRep: 0,
            costEcto: 0,
            desc: '+67% a las ganancias por clic en la campana.'
        },
        {
            id: 'sk_raccoon_clerk',
            category: 'click',
            iconName: 'raccoon',
            name: 'Protocolo Recepción Mapache',
            cost: 750,
            costRep: 10,
            costEcto: 0,
            desc: 'Skins el mapache toca la campana automáticamente 1 vez por segundo.'
        },
        {
            id: 'sk_clover67',
            category: 'luck',
            iconName: 'luck',
            name: 'Trébol Mutante de 67 Hojas',
            cost: 2800,
            costRep: 20,
            costEcto: 5,
            desc: 'Duplica tu Suerte (2.0x) y aumenta la probabilidad de Crítico.'
        },
        {
            id: 'sk_schrodinger',
            category: 'arcane',
            iconName: 'flask',
            name: 'Plomería Cuántica de Schrödinger',
            cost: 12000,
            costRep: 35,
            costEcto: 20,
            desc: '+67% a ingresos pasivos y +35% de Ectoplasma en todas las habitaciones.'
        },
        {
            id: 'sk_buffet67',
            category: 'passive',
            iconName: 'spice',
            name: 'Buffet con 67 Especias',
            cost: 55000,
            costRep: 60,
            costEcto: 0,
            desc: 'Suite Fantasma y Cueva VIP de Mapaches producen x6.7.'
        },
        {
            id: 'sk_slot_magnet',
            category: 'luck',
            iconName: 'slots',
            name: 'Imán de Tragamonedas',
            cost: 180000,
            costRep: 90,
            costEcto: 45,
            desc: '+30% de suerte en el Casino 67 y mejores premios de minijuegos.'
        },
        {
            id: 'sk_frenzy_plus',
            category: 'click',
            iconName: 'bolt',
            name: 'Frenesí Extendido 67',
            cost: 850000,
            costRep: 140,
            costEcto: 100,
            desc: 'El Frenesí dura 12s, desbloquea Tier 3+ y eleva el techo máximo a x100.'
        },
        {
            id: 'sk_cosmic_tip',
            category: 'arcane',
            iconName: 'star',
            name: 'Propinas Cósmicas',
            cost: 4200000,
            costRep: 220,
            costEcto: 260,
            desc: '6.7% por clic de cobrar 10 segundos de GPS instantáneos.'
        },
        {
            id: 'sk_vortex67',
            category: 'arcane',
            iconName: 'portal',
            name: 'Vórtice Supremo 67',
            cost: 67000000,
            costRep: 400,
            costEcto: 800,
            desc: 'Multiplica TODA la producción del hotel por x6.7 y duplica el Ectoplasma.'
        }
    ];

    const VIPS_DEF = [
        {
            id: 'vip_rac',
            name: 'General Mapache "Lava-Tazas"',
            req: 0,
            bonusText: '+10% a ingresos de habitaciones',
            iconName: 'raccoon',
            story: 'Exige que las copas se laven con refresco de lima. Mantiene el lobby impecable.'
        },
        {
            id: 'vip_bride',
            name: 'La Novia Fantasma del 67',
            req: 1500,
            bonusText: '+15% a ganancias por clic',
            iconName: 'ghost',
            story: 'Lleva 140 años esperando en la suite 67 mientras disfruta cócteles neón.'
        },
        {
            id: 'vip_alien',
            name: 'Embajador Zorgon de Andrómeda',
            req: 75000,
            bonusText: '+20% a ingresos pasivos globales',
            iconName: 'alien',
            story: 'Evalúa si la Tierra será convertida en balneario galáctico.'
        },
        {
            id: 'vip_grandpa',
            name: 'Holograma de Don Sesenta y Siete',
            req: 1500000,
            bonusText: '+0.5x de Suerte permanente',
            iconName: 'grandpa',
            story: 'El fundador original. Escondió mapas estelares detrás del papel tapiz.'
        },
        {
            id: 'vip_cat',
            name: 'Gato Poligonal de 32 Bits',
            req: 67000000,
            bonusText: '+35% a toda la producción',
            iconName: 'cat',
            story: 'Ronronea en baja resolución y atrae monedas perdidas entre dimensiones.'
        }
    ];

    const ACHIEVEMENTS_DEF = [
        {
            id: 'ach_first67',
            name: 'Fiebre del 67',
            iconName: 'bolt',
            desc: 'Alcanza un combo de 67 clics en la campana.',
            check: s => (s.stats.maxCombo || 0) >= 67
        },
        {
            id: 'ach_100clicks',
            name: 'Dedos de Acero',
            iconName: 'bell',
            desc: 'Realiza 100 clics en la campana del lobby.',
            check: s => (s.stats.totalClicks || 0) >= 100
        },
        {
            id: 'ach_10rooms',
            name: 'Hotelero en Ascenso',
            iconName: 'rooms',
            desc: 'Posee 10 habitaciones activas en total.',
            check: s => countTotalRooms(s) >= 10
        },
        {
            id: 'ach_67rooms',
            name: 'Imperio 67',
            iconName: 'crown',
            desc: 'Posee 67 habitaciones activas en total.',
            check: s => countTotalRooms(s) >= 67
        },
        {
            id: 'ach_million',
            name: 'Primer Millón Cósmico',
            iconName: 'coin',
            desc: 'Acumula 1,000,000 monedas históricas.',
            check: s => (s.lifetimeEarnings || 0) >= 1e6
        },
        {
            id: 'ach_gambler',
            name: 'Rey del Casino',
            iconName: 'slots',
            desc: 'Gana 3 veces en los minijuegos del hotel.',
            check: s => (s.stats.minigameWins || 0) >= 3
        },
        {
            id: 'ach_prestige',
            name: 'Venta Intergaláctica',
            iconName: 'prestige',
            desc: 'Completa tu primera Ascensión de Prestigio.',
            check: s => (s.stats.prestigeCount || 0) >= 1
        },
        {
            id: 'ach_rep100',
            name: 'Cinco Estrellas del Caos',
            iconName: 'reputation',
            desc: 'Acumula 100 puntos de Reputación histórica.',
            check: s => (s.lifetimeReputation || 0) >= 100
        },
        {
            id: 'ach_ecto100',
            name: 'Cazador de Ectoplasma',
            iconName: 'ectoplasm',
            desc: 'Recolecta 100 unidades de Ectoplasma histórico.',
            check: s => (s.lifetimeEctoplasm || 0) >= 100
        },
        {
            id: 'ach_keys5',
            name: 'Llavero Maestro',
            iconName: 'masterKey',
            desc: 'Consigue 5 Llaves Maestras históricas.',
            check: s => (s.lifetimeMasterKeys || 0) >= 5
        },
        {
            id: 'ach_crisis5',
            name: 'Apagafuegos Profesional',
            iconName: 'crisis',
            desc: 'Resuelve con éxito 5 crisis del hotel.',
            check: s => (s.stats.crisesDefeated || 0) >= 5
        },
        {
            id: 'ach_guests25',
            name: 'Anfitrión Incomparable',
            iconName: 'star',
            desc: 'Atiende a 25 huéspedes en la recepción.',
            check: s => (s.stats.guestsServed || 0) >= 25
        },
        {
            id: 'ach_expedition1',
            name: 'Primer Piso Secreto',
            iconName: 'expeditions',
            desc: 'Completa tu primera expedición por el ascensor.',
            check: s => (s.stats.expeditionsCompleted || 0) >= 1
        },
        {
            id: 'ach_relics3',
            name: 'Curador del Museo 67',
            iconName: 'relic',
            desc: 'Reúne 3 reliquias distintas en el Museo.',
            check: s => (s.expeditions.relicsOwned || []).length >= 3
        },
        {
            id: 'ach_synergy3',
            name: 'Arquitecto de Sinergias',
            iconName: 'upgrades',
            desc: 'Activa 3 sinergias cruzadas en una misma Run.',
            check: s => Object.values(s.rooms.synergiesUnlocked || {}).filter(Boolean).length >= 3
        },
        {
            id: 'ach_challenge1',
            name: 'Maestro del Riesgo',
            iconName: 'skull',
            desc: 'Completa un Desafío de Run y asciende con éxito.',
            check: s => (s.prestige.completedChallenges || []).length >= 1
        }
    ];

    const CONSTELLATION_DEF = [
        {
            id: 'const_origin',
            name: 'Estrella del Fundador',
            iconName: 'star',
            maxLevel: 5,
            baseCost: 1,
            costScale: 2,
            currency: 'tokens',
            reqNode: null,
            x: 50,
            y: 50,
            desc: '+35% a toda la producción de monedas del hotel por nivel.'
        },
        {
            id: 'const_click_echo',
            name: 'Eco de la Campana',
            iconName: 'bell',
            maxLevel: 5,
            baseCost: 2,
            costScale: 2,
            currency: 'tokens',
            reqNode: 'const_origin',
            x: 32,
            y: 34,
            desc: '+45% al valor de cada clic y +1s de duración de Frenesí por nivel.'
        },
        {
            id: 'const_reputation',
            name: 'Corona de Hospitalidad',
            iconName: 'reputation',
            maxLevel: 5,
            baseCost: 2,
            costScale: 2,
            currency: 'tokens',
            reqNode: 'const_origin',
            x: 68,
            y: 34,
            desc: '+30% a la Reputación ganada y +10% al bono de propina por nivel.'
        },
        {
            id: 'const_ectoplasm',
            name: 'Nebulosa Espectral',
            iconName: 'ectoplasm',
            maxLevel: 5,
            baseCost: 3,
            costScale: 2,
            currency: 'tokens',
            reqNode: 'const_origin',
            x: 32,
            y: 66,
            desc: '+40% a la generación de Ectoplasma por nivel.'
        },
        {
            id: 'const_headstart',
            name: 'Capital de Reinicio',
            iconName: 'coin',
            maxLevel: 5,
            baseCost: 2,
            costScale: 2.2,
            currency: 'tokens',
            reqNode: 'const_origin',
            x: 68,
            y: 66,
            desc: 'Empieza cada Run con +500 monedas y +1 Suite Fantasma por nivel.'
        },
        {
            id: 'const_discount',
            name: 'Contratos del Consejo 67',
            iconName: 'rooms',
            maxLevel: 5,
            baseCost: 4,
            costScale: 2.2,
            currency: 'tokens',
            reqNode: 'const_reputation',
            x: 84,
            y: 45,
            desc: '-4% al costo de todas las habitaciones por nivel (máx -20%).'
        },
        {
            id: 'const_luck',
            name: 'Órbita de la Fortuna',
            iconName: 'luck',
            maxLevel: 5,
            baseCost: 4,
            costScale: 2.2,
            currency: 'tokens',
            reqNode: 'const_click_echo',
            x: 16,
            y: 45,
            desc: '+0.25x de Suerte permanente y +2% de probabilidad de Crítico por nivel.'
        },
        {
            id: 'const_offline',
            name: 'Conserje Nocturno',
            iconName: 'night',
            maxLevel: 3,
            baseCost: 5,
            costScale: 2.5,
            currency: 'tokens',
            reqNode: 'const_ectoplasm',
            x: 18,
            y: 78,
            desc: '+15% a las ganancias offline por nivel (de 50% hasta 95%).'
        },
        {
            id: 'auto_bell',
            name: 'Autómata de Campana',
            iconName: 'bolt',
            maxLevel: 3,
            baseCost: 3,
            costScale: 3,
            currency: 'tokens',
            reqNode: 'const_click_echo',
            x: 24,
            y: 18,
            isAutomator: true,
            automatorKey: 'bell',
            desc: 'Toca la campana automáticamente (2/4/6 clics por segundo según nivel).'
        },
        {
            id: 'auto_rooms',
            name: 'Autómata Constructor',
            iconName: 'rooms',
            maxLevel: 1,
            baseCost: 6,
            costScale: 1,
            currency: 'tokens',
            reqNode: 'const_headstart',
            x: 82,
            y: 78,
            isAutomator: true,
            automatorKey: 'rooms',
            desc: 'Compra automáticamente la habitación más económica disponible cada 3 segundos.'
        },
        {
            id: 'auto_checkins',
            name: 'Autómata de Recepción',
            iconName: 'quest',
            maxLevel: 1,
            baseCost: 5,
            costScale: 1,
            currency: 'tokens',
            reqNode: 'const_reputation',
            x: 76,
            y: 18,
            isAutomator: true,
            automatorKey: 'checkins',
            desc: 'Atiende automáticamente a los huéspedes en cola antes de que se marchen.'
        },
        {
            id: 'auto_expeditions',
            name: 'Autómata del Ascensor',
            iconName: 'expeditions',
            maxLevel: 1,
            baseCost: 8,
            costScale: 1,
            currency: 'tokens',
            reqNode: 'const_discount',
            x: 90,
            y: 62,
            isAutomator: true,
            automatorKey: 'expeditions',
            desc: 'Relanza automáticamente expediciones en tu último piso despejado.'
        }
    ];

    const BLACK_MARKET_DEF = [
        {
            id: 'bm_clock_accel',
            name: 'Reloj de Bolsillo Distorsionado',
            iconName: 'cosmic67',
            costShards: 2,
            reqRun: 2,
            desc: 'Potencia un +50% todos los bonos del ciclo Día/Noche y de la Hora 67.'
        },
        {
            id: 'bm_master_forge',
            name: 'Forja Clandestina de Llaves',
            iconName: 'masterKey',
            costShards: 3,
            reqRun: 2,
            desc: 'Forja +1 Llave Maestra automática cada 2 días del hotel y +25% recompensas de expedición.'
        },
        {
            id: 'bm_frenzy_overdrive',
            name: 'Condensador de Caos 67',
            iconName: 'bolt',
            costShards: 5,
            reqRun: 2,
            desc: 'Cada clic suma +2 al combo y el Frenesí activo aplica x1.5 a todo el GPS pasivo.'
        },
        {
            id: 'bm_multiverse_deed',
            name: 'Escritura del Multiverso',
            iconName: 'crown',
            costShards: 8,
            reqRun: 2,
            desc: 'Multiplica TODA la producción de monedas, reputación y ectoplasma por x2.67.'
        }
    ];

    const CHALLENGES_DEF = [
        {
            id: 'ch_no_click',
            name: 'Silencio en Recepción',
            iconName: 'mute',
            goalEarnings: 500000,
            desc: 'Los clics en la campana no producen monedas. Alcanza 500K en la Run y Asciende.',
            rewardText: 'Recompensa permanente: +50% a todo el GPS pasivo de habitaciones.'
        },
        {
            id: 'ch_permanent_night',
            name: 'Noche Eterna del 67',
            iconName: 'night',
            goalEarnings: 1000000,
            desc: 'El reloj queda fijado en Noche y las habitaciones cuestan +15%. Alcanza 1M y Asciende.',
            rewardText: 'Recompensa permanente: x2.0 a toda la generación de Ectoplasma.'
        },
        {
            id: 'ch_double_crisis',
            name: 'Temporada de Caos Doble',
            iconName: 'crisis',
            goalEarnings: 2000000,
            desc: 'Las crisis aparecen el doble de rápido y los huéspedes pierden paciencia antes. Alcanza 2M y Asciende.',
            rewardText: 'Recompensa permanente: +67% a recompensas de Crisis, Check-ins y Reputación.'
        },
        {
            id: 'ch_tax_67',
            name: 'Impuesto Intergaláctico del 67%',
            iconName: 'skull',
            goalEarnings: 5000000,
            desc: 'Todas tus ganancias de monedas sufren un impuesto del 67%. Alcanza 5M y Asciende.',
            rewardText: 'Recompensa permanente: +67% monedas globales y +2 Fragmentos 67 por Ascensión.'
        }
    ];

    function countTotalRooms(s) {
        const counts = (s && s.rooms && s.rooms.counts) ? s.rooms.counts : {};
        return Object.values(counts).reduce((acc, v) => acc + (Number(v) || 0), 0);
    }

    function createDefaultState() {
        const counts = {};
        const milestones = {};
        BUILDINGS_DEF.forEach(b => {
            counts[b.id] = 0;
            milestones[b.id] = [];
        });

        const skillsUnlocked = {};
        SKILLS_DEF.forEach(sk => {
            skillsUnlocked[sk.id] = false;
        });

        const achievements = {};
        ACHIEVEMENTS_DEF.forEach(a => {
            achievements[a.id] = false;
        });

        return {
            version: 2,
            coins: 15,
            reputation: 0,
            ectoplasm: 0,
            masterKeys: 0,

            lifetimeEarnings: 15,
            runEarnings: 15,
            lifetimeReputation: 0,
            lifetimeEctoplasm: 0,
            lifetimeMasterKeys: 0,

            dayClock: {
                day: 1,
                phase: 'morning',
                progress: 0,
                phaseProgress: 0,
                totalElapsedDays: 0
            },

            clickLevel: 0,

            rooms: {
                counts,
                milestones,
                synergiesUnlocked: {}
            },

            skillsUnlocked,

            prestige: {
                run: 1,
                tokens: 0,
                shards67: 0,
                constellation: {},
                automatorsEnabled: {
                    bell: true,
                    rooms: false,
                    checkins: true,
                    expeditions: false
                },
                blackMarketUnlocked: false,
                blackMarketItems: {},
                activeChallenge: null,
                completedChallenges: []
            },

            story: {
                chapter: 1,
                completedChapters: [],
                triggeredScenes: [],
                currentObjectiveId: 'obj_ch1_1',
                flags: {},
                loreUnlocked: ['lore_01'],
                endingsUnlocked: []
            },

            expeditions: {
                unlockedFloors: [7],
                clearedFloors: [],
                active: null,
                relicsOwned: [],
                equippedRelics: [null, null, null],
                maxSlots: 3
            },

            minigames: {
                cooldowns: { slots: 0, pipes: 0, raccoons: 0, wheel: 0 },
                slotBet: 50,
                playsCount: { slots: 0, pipes: 0, raccoons: 0, wheel: 0 }
            },

            achievements,

            stats: {
                playTimeSec: 0,
                totalClicks: 0,
                maxCombo: 0,
                maxFrenzyTier: 0,
                crisesDefeated: 0,
                crisesFailed: 0,
                guestsServed: 0,
                guestsMissed: 0,
                minigameWins: 0,
                expeditionsCompleted: 0,
                relicsFound: 0,
                orbsCollected: 0,
                totalRoomsBought: 0,
                prestigeCount: 0
            },

            audioSettings: {
                master: 0.85,
                music: 0.55,
                sfx: 0.80,
                voice: 0.75,
                muted: false,
                musicEnabled: true
            },

            uiPrefs: {
                crtEnabled: true,
                mascotMinimized: false,
                buyMultiplier: 1
            },

            lastSavedAt: Date.now()
        };
    }

    let state = createDefaultState();

    const runtime = {
        buyMultiplier: 1,
        slotBet: 50,
        frenzy: {
            combo: 0,
            tier: 0,
            multiplier: 1,
            active: false,
            endsAt: 0,
            lastClickTs: 0,
            decayRate: 1
        },
        activeCrisis: null,
        tempBuffs: []
    };

    // Aliases retrocompatibles en runtime
    Object.defineProperties(runtime, {
        comboCount: {
            enumerable: true,
            get() { return runtime.frenzy.combo; },
            set(val) { runtime.frenzy.combo = Math.max(0, Number(val) || 0); }
        },
        isFrenzy: {
            enumerable: true,
            get() { return runtime.frenzy.active; },
            set(val) { runtime.frenzy.active = Boolean(val); }
        },
        frenzyEndTs: {
            enumerable: true,
            get() { return runtime.frenzy.endsAt; },
            set(val) { runtime.frenzy.endsAt = Number(val) || 0; }
        },
        lastClickTs: {
            enumerable: true,
            get() { return runtime.frenzy.lastClickTs; },
            set(val) { runtime.frenzy.lastClickTs = Number(val) || 0; }
        }
    });

    // Acumuladores internos para automatizadores
    let raccoonClerkAcc = 0;
    let autoBellAcc = 0;
    let autoRoomsAcc = 0;

    function emit(eventName, detail = {}) {
        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
            window.dispatchEvent(new CustomEvent(eventName, { detail }));
        }
    }

    function resolveBuildingDef(bDefOrId) {
        if (!bDefOrId) return null;
        if (typeof bDefOrId === 'string') {
            return BUILDINGS_DEF.find(b => b.id === bDefOrId) || null;
        }
        if (typeof bDefOrId === 'object' && bDefOrId.id) {
            return BUILDINGS_DEF.find(b => b.id === bDefOrId.id) || bDefOrId;
        }
        return null;
    }

    function getConstellationLevel(nodeId) {
        return Math.max(0, Math.floor(Number(state.prestige.constellation[nodeId]) || 0));
    }

    function getConstellationCost(nodeId) {
        const node = CONSTELLATION_DEF.find(n => n.id === nodeId);
        if (!node) return Infinity;
        const lvl = getConstellationLevel(nodeId);
        if (lvl >= node.maxLevel) return Infinity;
        return Math.max(1, Math.floor(node.baseCost * Math.pow(node.costScale, lvl)));
    }

    function getRelicBonus(statName) {
        if (typeof window !== 'undefined' && window.HotelExpeditions && typeof window.HotelExpeditions.getRelicBonuses === 'function') {
            const bonuses = window.HotelExpeditions.getRelicBonuses();
            if (bonuses && typeof bonuses[statName] === 'number' && Number.isFinite(bonuses[statName])) {
                return bonuses[statName];
            }
        }
        return 0;
    }

    function getTempBuffMult(statName) {
        const now = Date.now();
        let mult = 1;
        for (let i = 0; i < runtime.tempBuffs.length; i++) {
            const b = runtime.tempBuffs[i];
            if (b.endsAt > now && b.stat === statName) {
                mult *= b.mult;
            }
        }
        return mult;
    }

    function addTempBuff(id, stat, mult, durationSec) {
        const now = Date.now();
        const endsAt = now + Math.max(1, Number(durationSec) || 10) * 1000;
        const idx = runtime.tempBuffs.findIndex(b => b.id === id);
        const entry = { id, stat, mult: Number(mult) || 1, endsAt };
        if (idx >= 0) {
            runtime.tempBuffs[idx] = entry;
        } else {
            runtime.tempBuffs.push(entry);
        }
        emit('h67:state-changed', { reason: 'temp-buff', state });
        return entry;
    }

    function getChallengeModifiers() {
        const active = state.prestige.activeChallenge;
        return {
            activeId: active,
            noClick: active === 'ch_no_click',
            permanentNight: active === 'ch_permanent_night',
            doubleCrisis: active === 'ch_double_crisis',
            tax67: active === 'ch_tax_67',
            crisisRateMult: active === 'ch_double_crisis' ? 2.0 : 1.0,
            patienceDrainMult: active === 'ch_double_crisis' ? 1.5 : 1.0,
            roomCostMult: active === 'ch_permanent_night' ? 1.15 : 1.0,
            coinTaxMult: active === 'ch_tax_67' ? 0.33 : 1.0
        };
    }

    function getDayClock() {
        return state.dayClock;
    }

    function computePhaseFromProgress(progress) {
        if (state.prestige.activeChallenge === 'ch_permanent_night') {
            return { phase: 'night', phaseProgress: progress };
        }
        if (progress < 0.32) {
            return { phase: 'morning', phaseProgress: progress / 0.32 };
        }
        if (progress < 0.64) {
            return { phase: 'afternoon', phaseProgress: (progress - 0.32) / 0.32 };
        }
        if (progress < 0.90) {
            return { phase: 'night', phaseProgress: (progress - 0.64) / 0.26 };
        }
        return { phase: 'cosmic67', phaseProgress: (progress - 0.90) / 0.10 };
    }

    function getPhaseModifiers() {
        const phase = state.prestige.activeChallenge === 'ch_permanent_night' ? 'night' : state.dayClock.phase;
        const bmBoost = state.prestige.blackMarketItems.bm_clock_accel ? 1.5 : 1.0;

        if (phase === 'morning') {
            return {
                phase: 'morning',
                label: 'Mañana',
                iconName: 'morning',
                coinsMult: 1 + 0.10 * bmBoost,
                ectoplasmMult: 1.0,
                repMult: 1 + 0.15 * bmBoost,
                critBonus: 0
            };
        }
        if (phase === 'afternoon') {
            return {
                phase: 'afternoon',
                label: 'Tarde',
                iconName: 'afternoon',
                coinsMult: 1 + 0.20 * bmBoost,
                ectoplasmMult: 1.0,
                repMult: 1.0,
                critBonus: 0.03 * bmBoost
            };
        }
        if (phase === 'night') {
            return {
                phase: 'night',
                label: 'Noche',
                iconName: 'night',
                coinsMult: 1.0,
                ectoplasmMult: 2.0 * bmBoost,
                repMult: 1.0,
                critBonus: 0.05 * bmBoost
            };
        }
        return {
            phase: 'cosmic67',
            label: 'Hora 67',
            iconName: 'cosmic67',
            coinsMult: 2.5 * bmBoost,
            ectoplasmMult: 3.0 * bmBoost,
            repMult: 1.5 * bmBoost,
            critBonus: 0.15 * bmBoost
        };
    }

    function getReputationBonus() {
        const scale = 0.25 + 0.10 * getConstellationLevel('const_reputation');
        return 1 + Math.log10(1 + Math.max(0, state.reputation)) * scale;
    }

    function getPrestigeMultiplier() {
        const fromTokens = 0.50 * (state.prestige.tokens || 0);
        const fromShards = 0.15 * (state.prestige.shards67 || 0);
        return 1 + fromTokens + fromShards;
    }

    function getAchievementBonus() {
        const unlocked = Object.values(state.achievements).filter(Boolean).length;
        return 1 + unlocked * 0.06;
    }

    function getLuckFactor() {
        let luck = 1.0;
        if (state.skillsUnlocked.sk_clover67) luck *= 2.0;
        if (state.lifetimeEarnings >= 1500000) luck += 0.5; // VIP Don 67
        luck += 0.25 * getConstellationLevel('const_luck');
        luck += getRelicBonus('luck');
        luck *= getTempBuffMult('luck');
        return luck;
    }

    function getResource(type) {
        switch (type) {
            case 'coins': return state.coins;
            case 'reputation': return state.reputation;
            case 'ectoplasm': return state.ectoplasm;
            case 'masterKeys': return state.masterKeys;
            case 'tokens': return state.prestige.tokens;
            case 'shards67': return state.prestige.shards67;
            default: return 0;
        }
    }

    function addResource(type, amount, meta = {}) {
        if (!Number.isFinite(amount) || amount <= 0) return 0;
        let finalAmount = amount;

        if (type === 'reputation' && !meta.raw) {
            let repMult = getPhaseModifiers().repMult;
            repMult *= (1 + 0.30 * getConstellationLevel('const_reputation'));
            if (state.prestige.blackMarketItems.bm_multiverse_deed) repMult *= 2.67;
            if (state.prestige.completedChallenges.includes('ch_double_crisis')) repMult *= 1.67;
            repMult *= (1 + getRelicBonus('reputation'));
            repMult *= getTempBuffMult('reputation');
            finalAmount = amount * repMult;
        }

        switch (type) {
            case 'coins':
                state.coins += finalAmount;
                state.lifetimeEarnings += finalAmount;
                state.runEarnings += finalAmount;
                break;
            case 'reputation':
                state.reputation += finalAmount;
                state.lifetimeReputation += finalAmount;
                break;
            case 'ectoplasm':
                state.ectoplasm += finalAmount;
                state.lifetimeEctoplasm += finalAmount;
                break;
            case 'masterKeys':
                state.masterKeys += finalAmount;
                state.lifetimeMasterKeys += finalAmount;
                break;
            case 'tokens':
                state.prestige.tokens += Math.floor(finalAmount);
                break;
            case 'shards67':
                state.prestige.shards67 += Math.floor(finalAmount);
                break;
            default:
                return 0;
        }

        if (!meta.silent) {
            emit('h67:state-changed', { reason: `resource:${type}`, state });
        }
        return finalAmount;
    }

    function spendResource(type, amount) {
        if (!Number.isFinite(amount) || amount < 0) return false;
        if (amount === 0) return true;
        const current = getResource(type);
        if (current + 1e-9 < amount) return false;

        switch (type) {
            case 'coins':
                state.coins = Math.max(0, state.coins - amount);
                break;
            case 'reputation':
                state.reputation = Math.max(0, state.reputation - amount);
                break;
            case 'ectoplasm':
                state.ectoplasm = Math.max(0, state.ectoplasm - amount);
                break;
            case 'masterKeys':
                state.masterKeys = Math.max(0, state.masterKeys - amount);
                break;
            case 'tokens':
                state.prestige.tokens = Math.max(0, state.prestige.tokens - Math.floor(amount));
                break;
            case 'shards67':
                state.prestige.shards67 = Math.max(0, state.prestige.shards67 - Math.floor(amount));
                break;
            default:
                return false;
        }
        return true;
    }

    function addCoins(amount) {
        return addResource('coins', amount, { silent: true });
    }

    function spendCoins(amount) {
        return spendResource('coins', amount);
    }

    function getRoomCount(roomId) {
        return Math.max(0, Math.floor(Number(state.rooms.counts[roomId]) || 0));
    }

    function getTotalRooms() {
        return countTotalRooms(state);
    }

    function getMaxUnlockedFrenzyTier() {
        const chapter = (state.story && state.story.chapter) || 1;
        const run = (state.prestige && state.prestige.run) || 1;
        if (chapter >= 4 || run >= 2) return 5;
        if (chapter >= 3) return 4;
        if (chapter >= 2 || state.skillsUnlocked.sk_frenzy_plus) return 3;
        if (getTotalRooms() >= 5 || state.clickLevel >= 5) return 2;
        return 1;
    }

    function computeFrenzyTierAndMult(combo) {
        let rawTier = 0;
        for (let i = FRENZY_TIERS.length - 1; i >= 0; i--) {
            if (combo >= FRENZY_TIERS[i].minCombo) {
                rawTier = FRENZY_TIERS[i].tier;
                break;
            }
        }
        const maxTier = getMaxUnlockedFrenzyTier();
        const tier = Math.min(rawTier, maxTier);
        let mult = FRENZY_TIERS[tier].mult;
        if (tier === 5 && state.skillsUnlocked.sk_frenzy_plus) {
            mult = 100;
        }
        return { tier, mult };
    }

    function getFrenzyState() {
        return {
            combo: runtime.frenzy.combo,
            tier: runtime.frenzy.tier,
            maxUnlockedTier: getMaxUnlockedFrenzyTier(),
            multiplier: runtime.frenzy.multiplier,
            active: runtime.frenzy.active,
            endsAt: runtime.frenzy.endsAt,
            remainingMs: runtime.frenzy.active ? Math.max(0, runtime.frenzy.endsAt - Date.now()) : 0
        };
    }

    function triggerFrenzyBoost(durationSec) {
        const baseDur = state.skillsUnlocked.sk_frenzy_plus ? 12 : 8;
        const constBonus = getConstellationLevel('const_click_echo');
        const dur = Number.isFinite(durationSec) && durationSec > 0 ? durationSec : (baseDur + constBonus);
        const maxTier = getMaxUnlockedFrenzyTier();
        let mult = FRENZY_TIERS[maxTier].mult;
        if (maxTier === 5 && state.skillsUnlocked.sk_frenzy_plus) {
            mult = 100;
        }
        runtime.frenzy.active = true;
        runtime.frenzy.tier = maxTier;
        runtime.frenzy.multiplier = mult;
        runtime.frenzy.endsAt = Math.max(runtime.frenzy.endsAt, Date.now() + dur * 1000);
        if (maxTier > state.stats.maxFrenzyTier) {
            state.stats.maxFrenzyTier = maxTier;
        }
        emit('h67:state-changed', { reason: 'frenzy-start', state });
        return getFrenzyState();
    }

    function getClickYield(rollCrit = false) {
        if (state.prestige.activeChallenge === 'ch_no_click') {
            return { value: 0, isCrit: false, cosmicTipBonus: 0 };
        }

        let base = (1 + state.clickLevel * 1.5) * Math.pow(1.6, Math.floor(state.clickLevel / 10));
        if (state.skillsUnlocked.sk_bell_rad) base *= 1.67;
        if (state.skillsUnlocked.sk_vortex67) base *= 6.7;
        if (state.lifetimeEarnings >= 1500) base *= 1.15;      // VIP Novia Fantasma
        if (state.lifetimeEarnings >= 67000000) base *= 1.35;  // VIP Gato 32-bit

        base *= (1 + 0.45 * getConstellationLevel('const_click_echo'));
        base *= (1 + 0.35 * getConstellationLevel('const_origin'));
        if (state.prestige.blackMarketItems.bm_multiverse_deed) base *= 2.67;
        if (state.prestige.completedChallenges.includes('ch_tax_67')) base *= 1.67;
        if (state.prestige.activeChallenge === 'ch_tax_67') base *= 0.33;

        const phaseMods = getPhaseModifiers();
        base *= phaseMods.coinsMult;
        base *= getReputationBonus();
        base *= (1 + getRelicBonus('click')) * (1 + getRelicBonus('all'));
        base *= getTempBuffMult('click') * getTempBuffMult('all');

        let isCrit = false;
        if (rollCrit) {
            const critChance = Math.min(
                0.75,
                0.067 * getLuckFactor() + phaseMods.critBonus + getConstellationLevel('const_luck') * 0.02 + getRelicBonus('crit')
            );
            isCrit = Math.random() < critChance;
        }
        const critMult = isCrit ? 6.7 : 1.0;
        const frenzyMult = Math.max(1, runtime.frenzy.multiplier || 1);

        let value = base * getPrestigeMultiplier() * getAchievementBonus() * frenzyMult * critMult;
        let cosmicTipBonus = 0;

        if (rollCrit && state.skillsUnlocked.sk_cosmic_tip && Math.random() < 0.067) {
            cosmicTipBonus = getTotalGPS() * 10;
            value += cosmicTipBonus;
        }

        return {
            value,
            isCrit,
            cosmicTipBonus
        };
    }

    function registerBellClick() {
        const now = Date.now();
        state.stats.totalClicks += 1;
        runtime.frenzy.lastClickTs = now;

        const comboStep = state.prestige.blackMarketItems.bm_frenzy_overdrive ? 2 : 1;
        let frenzyTriggered = false;

        if (!runtime.frenzy.active) {
            runtime.frenzy.combo = Math.min(67, runtime.frenzy.combo + comboStep);
            if (runtime.frenzy.combo > state.stats.maxCombo) {
                state.stats.maxCombo = runtime.frenzy.combo;
            }
            const { tier, mult } = computeFrenzyTierAndMult(runtime.frenzy.combo);
            runtime.frenzy.tier = tier;
            runtime.frenzy.multiplier = mult;
            if (tier > state.stats.maxFrenzyTier) {
                state.stats.maxFrenzyTier = tier;
            }
            if (runtime.frenzy.combo >= 67) {
                triggerFrenzyBoost();
                frenzyTriggered = true;
            }
        } else {
            if (67 > state.stats.maxCombo) state.stats.maxCombo = 67;
        }

        const yieldRes = getClickYield(true);
        if (yieldRes.value > 0) {
            addResource('coins', yieldRes.value, { silent: true, source: 'click' });
        }

        return {
            value: yieldRes.value,
            isCrit: yieldRes.isCrit,
            cosmicTipBonus: yieldRes.cosmicTipBonus,
            frenzyTriggered,
            frenzy: getFrenzyState()
        };
    }

    function getClickUpgradeCost() {
        return Math.floor(25 * Math.pow(1.42, state.clickLevel));
    }

    function buyClickUpgrade() {
        const cost = getClickUpgradeCost();
        if (!spendResource('coins', cost)) return false;
        state.clickLevel += 1;
        emit('h67:state-changed', { reason: 'click-upgrade', state });
        return true;
    }

    function getBuildingCost(bDefOrId, amount = 1) {
        const bDef = resolveBuildingDef(bDefOrId);
        if (!bDef) return Infinity;
        const k = getRoomCount(bDef.id);
        const r = bDef.exp || 1.20;
        const discount = Math.max(0.80, 1 - 0.04 * getConstellationLevel('const_discount'));
        const chMult = getChallengeModifiers().roomCostMult;
        const scaledBase = bDef.baseCost * discount * chMult;

        if (amount <= 1) {
            return Math.floor(scaledBase * Math.pow(r, k));
        }
        return Math.floor(scaledBase * (Math.pow(r, k) * (Math.pow(r, amount) - 1)) / (r - 1));
    }

    function getMaxAffordable(bDefOrId) {
        const bDef = resolveBuildingDef(bDefOrId);
        if (!bDef) return 0;
        if (state.coins < getBuildingCost(bDef, 1)) return 0;

        const k = getRoomCount(bDef.id);
        const r = bDef.exp || 1.20;
        const discount = Math.max(0.80, 1 - 0.04 * getConstellationLevel('const_discount'));
        const chMult = getChallengeModifiers().roomCostMult;
        const scaledBase = bDef.baseCost * discount * chMult;

        let max = Math.floor(Math.log((state.coins * (r - 1)) / (scaledBase * Math.pow(r, k)) + 1) / Math.log(r));
        max = Math.max(1, max);
        while (max > 1 && getBuildingCost(bDef, max) > state.coins) {
            max -= 1;
        }
        return max;
    }

    function getRoomMilestoneMult(roomId) {
        const reached = (state.rooms.milestones && state.rooms.milestones[roomId]) || [];
        let mult = 1;
        for (let i = 0; i < reached.length; i++) {
            const cfg = MILESTONE_CONFIG[reached[i]];
            if (cfg) mult *= cfg.mult;
        }
        return mult;
    }

    function getRoomSynergyMult(roomId) {
        let mult = 1;
        for (let i = 0; i < SYNERGIES_DEF.length; i++) {
            const syn = SYNERGIES_DEF[i];
            if (syn.targetRoomId === roomId && state.rooms.synergiesUnlocked[syn.id]) {
                mult *= syn.mult;
            }
        }
        return mult;
    }

    function buyBuilding(roomId, amount = 1) {
        const bDef = resolveBuildingDef(roomId);
        if (!bDef) return false;
        const qty = amount === 'max' ? getMaxAffordable(bDef) : Math.max(1, Math.floor(Number(amount) || 1));
        if (qty <= 0) return false;

        const cost = getBuildingCost(bDef, qty);
        if (!spendResource('coins', cost)) return false;

        const prevCount = getRoomCount(bDef.id);
        const newCount = prevCount + qty;
        state.rooms.counts[bDef.id] = newCount;
        state.stats.totalRoomsBought += qty;

        if (!Array.isArray(state.rooms.milestones[bDef.id])) {
            state.rooms.milestones[bDef.id] = [];
        }

        // Verificar hitos recién alcanzados
        for (let i = 0; i < MILESTONES.length; i++) {
            const m = MILESTONES[i];
            if (newCount >= m && !state.rooms.milestones[bDef.id].includes(m)) {
                state.rooms.milestones[bDef.id].push(m);
                const cfg = MILESTONE_CONFIG[m];
                const rewardsGranted = {};
                if (cfg && cfg.rewards) {
                    Object.keys(cfg.rewards).forEach(resKey => {
                        const val = cfg.rewards[resKey];
                        rewardsGranted[resKey] = addResource(resKey, val, { silent: true, raw: true });
                    });
                }
                emit('h67:milestone', {
                    roomId: bDef.id,
                    roomName: bDef.name,
                    milestone: m,
                    mult: cfg ? cfg.mult : 1,
                    rewards: rewardsGranted
                });
            }
        }

        emit('h67:state-changed', { reason: 'buy-building', state });
        return true;
    }

    function buySynergy(synId) {
        const syn = SYNERGIES_DEF.find(s => s.id === synId);
        if (!syn || state.rooms.synergiesUnlocked[synId]) return false;
        if (getRoomCount(syn.reqRoomId) < syn.reqCount) return false;

        const cCoins = syn.costCoins || 0;
        const cRep = syn.costRep || 0;
        const cEcto = syn.costEcto || 0;

        if (state.coins + 1e-9 < cCoins) return false;
        if (state.reputation + 1e-9 < cRep) return false;
        if (state.ectoplasm + 1e-9 < cEcto) return false;

        spendResource('coins', cCoins);
        spendResource('reputation', cRep);
        spendResource('ectoplasm', cEcto);

        state.rooms.synergiesUnlocked[synId] = true;
        emit('h67:state-changed', { reason: 'buy-synergy', state });
        return true;
    }

    function buySkill(skillId) {
        const sk = SKILLS_DEF.find(s => s.id === skillId);
        if (!sk || state.skillsUnlocked[skillId]) return false;

        const cCoins = sk.cost || 0;
        const cRep = sk.costRep || 0;
        const cEcto = sk.costEcto || 0;

        if (state.coins + 1e-9 < cCoins) return false;
        if (state.reputation + 1e-9 < cRep) return false;
        if (state.ectoplasm + 1e-9 < cEcto) return false;

        spendResource('coins', cCoins);
        spendResource('reputation', cRep);
        spendResource('ectoplasm', cEcto);

        state.skillsUnlocked[skillId] = true;
        emit('h67:state-changed', { reason: 'buy-skill', state });
        return true;
    }

    function getBuildingGPS(bDefOrId) {
        const bDef = resolveBuildingDef(bDefOrId);
        if (!bDef) return 0;
        const count = getRoomCount(bDef.id);
        if (count <= 0) return 0;

        let mult = 1.10; // VIP General Mapache (desbloqueado desde inicio)
        if (state.skillsUnlocked.sk_buffet67 && (bDef.id === 'suite_ghost' || bDef.id === 'raccoon_vip')) mult *= 6.7;
        if (state.skillsUnlocked.sk_schrodinger) mult *= 1.67;
        if (state.skillsUnlocked.sk_vortex67) mult *= 6.7;
        if (state.lifetimeEarnings >= 75000) mult *= 1.20;    // VIP Embajador Zorgon
        if (state.lifetimeEarnings >= 67000000) mult *= 1.35; // VIP Gato 32-bit

        mult *= getRoomMilestoneMult(bDef.id);
        mult *= getRoomSynergyMult(bDef.id);
        mult *= getReputationBonus();
        mult *= getPhaseModifiers().coinsMult;
        mult *= (1 + 0.35 * getConstellationLevel('const_origin'));

        if (state.prestige.blackMarketItems.bm_multiverse_deed) mult *= 2.67;
        if (state.prestige.blackMarketItems.bm_frenzy_overdrive && runtime.frenzy.active) mult *= 1.5;
        if (state.prestige.completedChallenges.includes('ch_no_click')) mult *= 1.5;
        if (state.prestige.completedChallenges.includes('ch_tax_67')) mult *= 1.67;
        if (state.prestige.activeChallenge === 'ch_tax_67') mult *= 0.33;

        mult *= (1 + getRelicBonus('gps')) * (1 + getRelicBonus('all'));
        mult *= getTempBuffMult('gps') * getTempBuffMult('all');

        return count * bDef.baseIncome * mult * getPrestigeMultiplier() * getAchievementBonus();
    }

    function getTotalGPS() {
        let total = 0;
        for (let i = 0; i < BUILDINGS_DEF.length; i++) {
            total += getBuildingGPS(BUILDINGS_DEF[i]);
        }
        return total;
    }

    function getTotalEctoplasmPS() {
        let base = 0;
        for (let i = 0; i < BUILDINGS_DEF.length; i++) {
            const b = BUILDINGS_DEF[i];
            if (!b.ectoplasmRate) continue;
            const count = getRoomCount(b.id);
            if (count <= 0) continue;
            const mMult = getRoomMilestoneMult(b.id);
            const ectoMilestoneBoost = 1 + Math.log2(Math.max(1, mMult)) * 0.25;
            base += count * b.ectoplasmRate * ectoMilestoneBoost;
        }
        if (base <= 0) return 0;

        let mult = getPhaseModifiers().ectoplasmMult;
        if (state.skillsUnlocked.sk_schrodinger) mult *= 1.35;
        if (state.skillsUnlocked.sk_vortex67) mult *= 2.0;
        mult *= (1 + 0.40 * getConstellationLevel('const_ectoplasm'));
        if (state.prestige.blackMarketItems.bm_multiverse_deed) mult *= 2.67;
        if (state.prestige.completedChallenges.includes('ch_permanent_night')) mult *= 2.0;
        mult *= (1 + getRelicBonus('ectoplasm'));
        mult *= getTempBuffMult('ectoplasm');

        return base * mult;
    }

    function getPendingPrestigeTokens() {
        if (state.runEarnings < 250000) return 0;
        return Math.floor(Math.pow(state.runEarnings / 250000, 0.42));
    }

    function getPendingShards67() {
        const fromEarnings = state.runEarnings >= 1000000
            ? Math.floor(Math.pow(state.runEarnings / 1000000, 0.35))
            : 0;
        const fromRep = Math.floor(Math.max(0, state.reputation) / 250);
        const total = fromEarnings + fromRep;
        const challengeBonus = (state.prestige.completedChallenges.includes('ch_tax_67') && (total > 0 || getPendingPrestigeTokens() > 0)) ? 2 : 0;
        return total + challengeBonus;
    }

    function executePrestige(challengeId = null) {
        const tokensGained = getPendingPrestigeTokens();
        const shardsGained = getPendingShards67();

        let completedChallengeId = null;
        if (state.prestige.activeChallenge) {
            const chDef = CHALLENGES_DEF.find(c => c.id === state.prestige.activeChallenge);
            if (chDef && state.runEarnings >= chDef.goalEarnings) {
                completedChallengeId = chDef.id;
                if (!state.prestige.completedChallenges.includes(chDef.id)) {
                    state.prestige.completedChallenges.push(chDef.id);
                }
            }
        }

        if (tokensGained <= 0 && shardsGained <= 0 && !completedChallengeId) {
            return { ok: false, tokensGained: 0, shardsGained: 0 };
        }

        state.prestige.tokens += tokensGained;
        state.prestige.shards67 += shardsGained;
        state.prestige.run += 1;
        state.stats.prestigeCount += 1;

        if (state.prestige.run >= 2) {
            state.prestige.blackMarketUnlocked = true;
        }

        const validNextChallenge = challengeId && CHALLENGES_DEF.some(c => c.id === challengeId)
            ? challengeId
            : null;
        state.prestige.activeChallenge = validNextChallenge;

        // Reinicio de Run aplicando bonos permanentes de Constelación
        const headstartLvl = getConstellationLevel('const_headstart');
        const startCoins = 15 + headstartLvl * 500;
        state.coins = startCoins;
        state.runEarnings = startCoins;
        state.reputation = 0;
        state.ectoplasm = 0;
        state.clickLevel = 0;

        BUILDINGS_DEF.forEach(b => {
            state.rooms.counts[b.id] = 0;
            state.rooms.milestones[b.id] = [];
        });
        if (headstartLvl > 0) {
            state.rooms.counts.suite_ghost = headstartLvl;
        }
        state.rooms.synergiesUnlocked = {};

        SKILLS_DEF.forEach(sk => {
            state.skillsUnlocked[sk.id] = false;
        });

        runtime.frenzy.combo = 0;
        runtime.frenzy.tier = 0;
        runtime.frenzy.multiplier = 1;
        runtime.frenzy.active = false;
        runtime.frenzy.endsAt = 0;
        runtime.tempBuffs = [];

        save();
        emit('h67:prestige', {
            run: state.prestige.run,
            tokensGained,
            shardsGained,
            challengeId: state.prestige.activeChallenge,
            completedChallengeId
        });
        emit('h67:state-changed', { reason: 'prestige', state });

        return {
            ok: true,
            run: state.prestige.run,
            tokensGained,
            shardsGained,
            challengeId: state.prestige.activeChallenge,
            completedChallengeId
        };
    }

    function buyConstellationNode(nodeId) {
        const node = CONSTELLATION_DEF.find(n => n.id === nodeId);
        if (!node) return false;
        const lvl = getConstellationLevel(nodeId);
        if (lvl >= node.maxLevel) return false;
        if (node.reqNode && getConstellationLevel(node.reqNode) <= 0) return false;

        const cost = getConstellationCost(nodeId);
        const currency = node.currency || 'tokens';
        if (!spendResource(currency, cost)) return false;

        state.prestige.constellation[nodeId] = lvl + 1;
        save();
        emit('h67:state-changed', { reason: 'constellation', state });
        return true;
    }

    function toggleAutomator(autoKey) {
        const cleanKey = String(autoKey || '').replace(/^auto_/, '');
        if (!(cleanKey in state.prestige.automatorsEnabled)) return false;
        const nodeId = 'auto_' + cleanKey;
        if (getConstellationLevel(nodeId) <= 0) return false;

        state.prestige.automatorsEnabled[cleanKey] = !state.prestige.automatorsEnabled[cleanKey];
        emit('h67:state-changed', { reason: 'automator-toggle', state });
        return state.prestige.automatorsEnabled[cleanKey];
    }

    function buyBlackMarketItem(itemId) {
        if (!state.prestige.blackMarketUnlocked && state.prestige.run < 2) return false;
        const item = BLACK_MARKET_DEF.find(i => i.id === itemId);
        if (!item || state.prestige.blackMarketItems[itemId]) return false;
        if (!spendResource('shards67', item.costShards)) return false;

        state.prestige.blackMarketItems[itemId] = true;
        save();
        emit('h67:state-changed', { reason: 'black-market', state });
        return true;
    }

    function tick(dt) {
        const safeDt = Math.min(Math.max(Number(dt) || 0, 0), 5);
        if (safeDt <= 0) return;

        const now = Date.now();
        state.stats.playTimeSec += safeDt;

        // 1. Reloj Día / Noche / Hora 67
        const prevPhase = state.dayClock.phase;
        state.dayClock.progress += safeDt / DAY_CYCLE_SEC;
        if (state.dayClock.progress >= 1) {
            const daysPassed = Math.floor(state.dayClock.progress);
            state.dayClock.progress -= daysPassed;
            state.dayClock.day += daysPassed;
            state.dayClock.totalElapsedDays += daysPassed;
            if (state.prestige.blackMarketItems.bm_master_forge && state.dayClock.day % 2 === 0) {
                addResource('masterKeys', 1, { silent: false, source: 'black-market' });
            }
        }
        const phaseInfo = computePhaseFromProgress(state.dayClock.progress);
        state.dayClock.phase = phaseInfo.phase;
        state.dayClock.phaseProgress = phaseInfo.phaseProgress;
        if (prevPhase !== state.dayClock.phase) {
            emit('h67:state-changed', { reason: 'day-phase', state });
        }

        // 2. Ingresos pasivos (Monedas + Ectoplasma)
        const gps = getTotalGPS();
        if (gps > 0) {
            addResource('coins', gps * safeDt, { silent: true, source: 'gps' });
        }
        const eps = getTotalEctoplasmPS();
        if (eps > 0) {
            addResource('ectoplasm', eps * safeDt, { silent: true, source: 'ectoplasm' });
        }

        // 3. Limpieza de buffs temporales expirados
        if (runtime.tempBuffs.length > 0) {
            runtime.tempBuffs = runtime.tempBuffs.filter(b => b.endsAt > now);
        }

        // 4. Ciclo de Frenesí y decaimiento de combo
        if (runtime.frenzy.active) {
            if (now >= runtime.frenzy.endsAt) {
                runtime.frenzy.active = false;
                runtime.frenzy.combo = 0;
                runtime.frenzy.tier = 0;
                runtime.frenzy.multiplier = 1;
                runtime.frenzy.endsAt = 0;
                emit('h67:state-changed', { reason: 'frenzy-end', state });
            }
        } else if (runtime.frenzy.combo > 0 && (now - runtime.frenzy.lastClickTs) > 2200) {
            runtime.frenzy.combo = Math.max(0, runtime.frenzy.combo - safeDt * 10 * runtime.frenzy.decayRate);
            const { tier, mult } = computeFrenzyTierAndMult(runtime.frenzy.combo);
            runtime.frenzy.tier = tier;
            runtime.frenzy.multiplier = mult;
        }

        // 5. Habilidad Skins Recepcionista (1 clic/s)
        if (state.skillsUnlocked.sk_raccoon_clerk && state.prestige.activeChallenge !== 'ch_no_click') {
            raccoonClerkAcc += safeDt;
            if (raccoonClerkAcc >= 1.0) {
                const ticks = Math.floor(raccoonClerkAcc);
                raccoonClerkAcc -= ticks;
                const y = getClickYield(false).value * ticks;
                if (y > 0) addResource('coins', y, { silent: true, source: 'raccoon-clerk' });
            }
        }

        // 6. Autómata de Campana (Constelación)
        const autoBellLvl = getConstellationLevel('auto_bell');
        if (autoBellLvl > 0 && state.prestige.automatorsEnabled.bell && state.prestige.activeChallenge !== 'ch_no_click') {
            const cps = autoBellLvl * 2;
            autoBellAcc += safeDt * cps;
            if (autoBellAcc >= 1) {
                const clicks = Math.floor(autoBellAcc);
                autoBellAcc -= clicks;
                const y = getClickYield(false).value * clicks;
                if (y > 0) addResource('coins', y, { silent: true, source: 'auto-bell' });
            }
        }

        // 7. Autómata Constructor (Constelación)
        if (getConstellationLevel('auto_rooms') > 0 && state.prestige.automatorsEnabled.rooms) {
            autoRoomsAcc += safeDt;
            if (autoRoomsAcc >= 3.0) {
                autoRoomsAcc = 0;
                let cheapestId = null;
                let cheapestCost = Infinity;
                for (let i = 0; i < BUILDINGS_DEF.length; i++) {
                    const b = BUILDINGS_DEF[i];
                    const c = getBuildingCost(b, 1);
                    if (c <= state.coins && c < cheapestCost) {
                        cheapestCost = c;
                        cheapestId = b.id;
                    }
                }
                if (cheapestId) {
                    buyBuilding(cheapestId, 1);
                }
            }
        }
    }

    function checkAchievements() {
        const newlyUnlocked = [];
        for (let i = 0; i < ACHIEVEMENTS_DEF.length; i++) {
            const a = ACHIEVEMENTS_DEF[i];
            if (!state.achievements[a.id] && a.check(state)) {
                state.achievements[a.id] = true;
                newlyUnlocked.push(a);
            }
        }
        if (newlyUnlocked.length > 0) {
            emit('h67:state-changed', { reason: 'achievements', state });
        }
        return newlyUnlocked;
    }

    function migrateV1ToV2(v1) {
        const def = createDefaultState();
        def.coins = Number.isFinite(Number(v1.coins)) ? Math.max(0, Number(v1.coins)) : 15;
        def.lifetimeEarnings = Math.max(def.coins, Number.isFinite(Number(v1.lifetimeEarnings)) ? Number(v1.lifetimeEarnings) : def.coins);
        def.runEarnings = def.lifetimeEarnings;
        def.clickLevel = Math.max(0, Math.floor(Number(v1.clickLevel) || 0));

        const pTokens = Math.max(0, Math.floor(Number(v1.prestigeTokens) || 0));
        const pCount = Math.max(0, Math.floor(Number(v1.prestigeCount) || 0));
        def.prestige.tokens = pTokens;
        def.prestige.run = Math.max(1, 1 + pCount);
        def.prestige.blackMarketUnlocked = def.prestige.run >= 2;

        def.stats.prestigeCount = pCount;
        def.stats.totalClicks = Math.max(0, Math.floor(Number(v1.totalClicks) || 0));
        def.stats.maxCombo = Math.max(0, Math.floor(Number(v1.maxCombo) || 0));
        def.stats.minigameWins = Math.max(0, Math.floor(Number(v1.minigameWins) || 0));

        let totalRooms = 0;
        if (v1.buildingCounts && typeof v1.buildingCounts === 'object') {
            BUILDINGS_DEF.forEach(b => {
                const c = Math.max(0, Math.floor(Number(v1.buildingCounts[b.id]) || 0));
                def.rooms.counts[b.id] = c;
                totalRooms += c;
                MILESTONES.forEach(m => {
                    if (c >= m) {
                        def.rooms.milestones[b.id].push(m);
                        const cfg = MILESTONE_CONFIG[m];
                        if (cfg && cfg.rewards) {
                            if (cfg.rewards.reputation) {
                                def.reputation += cfg.rewards.reputation;
                                def.lifetimeReputation += cfg.rewards.reputation;
                            }
                            if (cfg.rewards.ectoplasm) {
                                def.ectoplasm += cfg.rewards.ectoplasm;
                                def.lifetimeEctoplasm += cfg.rewards.ectoplasm;
                            }
                            if (cfg.rewards.masterKeys) {
                                def.masterKeys += cfg.rewards.masterKeys;
                                def.lifetimeMasterKeys += cfg.rewards.masterKeys;
                            }
                            if (cfg.rewards.shards67) {
                                def.prestige.shards67 += cfg.rewards.shards67;
                            }
                        }
                    }
                });
            });
        }
        def.stats.totalRoomsBought = totalRooms;

        if (v1.skillsUnlocked && typeof v1.skillsUnlocked === 'object') {
            SKILLS_DEF.forEach(sk => {
                if (v1.skillsUnlocked[sk.id]) def.skillsUnlocked[sk.id] = true;
            });
        }

        if (v1.achievements && typeof v1.achievements === 'object') {
            ACHIEVEMENTS_DEF.forEach(a => {
                if (v1.achievements[a.id]) def.achievements[a.id] = true;
            });
        }

        def.lastSavedAt = Number(v1.lastSavedAt) || Date.now();
        return def;
    }

    function hydrateV2State(parsed) {
        const def = createDefaultState();
        const merged = Object.assign({}, def, parsed);
        merged.version = 2;

        merged.dayClock = Object.assign({}, def.dayClock, parsed.dayClock || {});
        merged.rooms = {
            counts: Object.assign({}, def.rooms.counts, (parsed.rooms && parsed.rooms.counts) || {}),
            milestones: Object.assign({}, def.rooms.milestones, (parsed.rooms && parsed.rooms.milestones) || {}),
            synergiesUnlocked: Object.assign({}, (parsed.rooms && parsed.rooms.synergiesUnlocked) || {})
        };
        BUILDINGS_DEF.forEach(b => {
            if (!Array.isArray(merged.rooms.milestones[b.id])) {
                merged.rooms.milestones[b.id] = [];
            }
        });

        merged.skillsUnlocked = Object.assign({}, def.skillsUnlocked, parsed.skillsUnlocked || {});
        merged.prestige = Object.assign({}, def.prestige, parsed.prestige || {});
        merged.prestige.constellation = Object.assign({}, (parsed.prestige && parsed.prestige.constellation) || {});
        merged.prestige.automatorsEnabled = Object.assign({}, def.prestige.automatorsEnabled, (parsed.prestige && parsed.prestige.automatorsEnabled) || {});
        merged.prestige.blackMarketItems = Object.assign({}, (parsed.prestige && parsed.prestige.blackMarketItems) || {});
        merged.prestige.completedChallenges = Array.isArray(merged.prestige.completedChallenges) ? merged.prestige.completedChallenges : [];
        if (merged.prestige.run >= 2) merged.prestige.blackMarketUnlocked = true;

        merged.story = Object.assign({}, def.story, parsed.story || {});
        merged.story.completedChapters = Array.isArray(merged.story.completedChapters) ? merged.story.completedChapters : [];
        merged.story.triggeredScenes = Array.isArray(merged.story.triggeredScenes) ? merged.story.triggeredScenes : [];
        merged.story.flags = Object.assign({}, (parsed.story && parsed.story.flags) || {});
        merged.story.loreUnlocked = Array.isArray(merged.story.loreUnlocked) && merged.story.loreUnlocked.length > 0 ? merged.story.loreUnlocked : ['lore_01'];
        merged.story.endingsUnlocked = Array.isArray(merged.story.endingsUnlocked) ? merged.story.endingsUnlocked : [];

        merged.expeditions = Object.assign({}, def.expeditions, parsed.expeditions || {});
        merged.expeditions.unlockedFloors = Array.isArray(merged.expeditions.unlockedFloors) && merged.expeditions.unlockedFloors.length > 0 ? merged.expeditions.unlockedFloors : [7];
        merged.expeditions.clearedFloors = Array.isArray(merged.expeditions.clearedFloors) ? merged.expeditions.clearedFloors : [];
        merged.expeditions.relicsOwned = Array.isArray(merged.expeditions.relicsOwned) ? merged.expeditions.relicsOwned : [];
        merged.expeditions.equippedRelics = Array.isArray(merged.expeditions.equippedRelics) ? merged.expeditions.equippedRelics : [null, null, null];

        merged.minigames = {
            cooldowns: Object.assign({}, def.minigames.cooldowns, (parsed.minigames && parsed.minigames.cooldowns) || {}),
            slotBet: (parsed.minigames && Number(parsed.minigames.slotBet)) || def.minigames.slotBet,
            playsCount: Object.assign({}, def.minigames.playsCount, (parsed.minigames && parsed.minigames.playsCount) || {})
        };

        merged.achievements = Object.assign({}, def.achievements, parsed.achievements || {});
        merged.stats = Object.assign({}, def.stats, parsed.stats || {});
        merged.audioSettings = Object.assign({}, def.audioSettings, parsed.audioSettings || {});
        merged.uiPrefs = Object.assign({}, def.uiPrefs, parsed.uiPrefs || {});

        return merged;
    }

    function save() {
        state.lastSavedAt = Date.now();
        state.uiPrefs.buyMultiplier = runtime.buyMultiplier;
        state.minigames.slotBet = runtime.slotBet;
        try {
            localStorage.setItem(SAVE_KEY_V2, JSON.stringify(state));
        } catch (err) {
            // Entorno sin localStorage disponible
        }
    }

    function load() {
        let offlineEarnings = 0;
        let offlineEctoplasm = 0;
        let elapsedSec = 0;
        let migratedFromV1 = false;

        try {
            const rawV2 = localStorage.getItem(SAVE_KEY_V2);
            if (rawV2) {
                const parsedV2 = JSON.parse(rawV2);
                state = hydrateV2State(parsedV2);
            } else {
                const rawV1 = localStorage.getItem(SAVE_KEY_V1);
                if (rawV1) {
                    if (!localStorage.getItem(SAVE_KEY_V1_BACKUP)) {
                        localStorage.setItem(SAVE_KEY_V1_BACKUP, rawV1);
                    }
                    const parsedV1 = JSON.parse(rawV1);
                    state = migrateV1ToV2(parsedV1);
                    migratedFromV1 = true;
                } else {
                    state = createDefaultState();
                }
            }

            runtime.buyMultiplier = state.uiPrefs.buyMultiplier || 1;
            runtime.slotBet = state.minigames.slotBet || 50;

            elapsedSec = Math.min(28800, Math.max(0, (Date.now() - (state.lastSavedAt || Date.now())) / 1000));
            if (elapsedSec > 10) {
                const offlineRate = Math.min(0.95, 0.50 + 0.15 * getConstellationLevel('const_offline'));
                offlineEarnings = getTotalGPS() * elapsedSec * offlineRate;
                offlineEctoplasm = getTotalEctoplasmPS() * elapsedSec * offlineRate;
                if (offlineEarnings > 0) addResource('coins', offlineEarnings, { silent: true, source: 'offline' });
                if (offlineEctoplasm > 0) addResource('ectoplasm', offlineEctoplasm, { silent: true, source: 'offline' });
            }
            if (migratedFromV1) save();
        } catch (err) {
            state = createDefaultState();
        }

        return {
            offlineEarnings,
            offlineEctoplasm,
            elapsedSec,
            migratedFromV1
        };
    }

    function exportSave() {
        state.lastSavedAt = Date.now();
        state.uiPrefs.buyMultiplier = runtime.buyMultiplier;
        state.minigames.slotBet = runtime.slotBet;
        return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    }

    function importSave(encoded) {
        const trimmed = String(encoded || '').trim();
        if (!trimmed) throw new Error('Código de guardado vacío');
        let json;
        if (trimmed.startsWith('{')) {
            json = trimmed;
        } else {
            json = decodeURIComponent(escape(atob(trimmed)));
        }
        const parsed = JSON.parse(json);
        if (typeof parsed !== 'object' || parsed === null || typeof parsed.coins !== 'number') {
            throw new Error('Formato de guardado inválido');
        }

        let migratedFromV1 = false;
        if (parsed.version === 2 || (parsed.rooms && parsed.prestige)) {
            state = hydrateV2State(parsed);
        } else {
            state = migrateV1ToV2(parsed);
            migratedFromV1 = true;
        }

        runtime.buyMultiplier = state.uiPrefs.buyMultiplier || 1;
        runtime.slotBet = state.minigames.slotBet || 50;
        runtime.frenzy.combo = 0;
        runtime.frenzy.tier = 0;
        runtime.frenzy.multiplier = 1;
        runtime.frenzy.active = false;
        runtime.frenzy.endsAt = 0;

        save();
        emit('h67:state-changed', { reason: 'import-save', state });
        return { migratedFromV1 };
    }

    function hardReset() {
        state = createDefaultState();
        runtime.buyMultiplier = 1;
        runtime.slotBet = 50;
        runtime.frenzy.combo = 0;
        runtime.frenzy.tier = 0;
        runtime.frenzy.multiplier = 1;
        runtime.frenzy.active = false;
        runtime.frenzy.endsAt = 0;
        runtime.activeCrisis = null;
        runtime.tempBuffs = [];
        save();
        emit('h67:state-changed', { reason: 'hard-reset', state });
    }

    function formatNumber(num) {
        if (!Number.isFinite(num)) return '0';
        const sign = num < 0 ? '-' : '';
        const abs = Math.abs(num);
        if (abs < 1000) return sign + (Number.isInteger(abs) ? String(abs) : abs.toFixed(1));
        if (abs < 1e6) return sign + (abs / 1e3).toFixed(2) + ' K';
        if (abs < 1e9) return sign + (abs / 1e6).toFixed(2) + ' M';
        if (abs < 1e12) return sign + (abs / 1e9).toFixed(2) + ' B';
        if (abs < 1e15) return sign + (abs / 1e12).toFixed(2) + ' T';
        if (abs < 1e18) return sign + (abs / 1e15).toFixed(2) + ' Qa';
        return sign + (abs / 1e18).toFixed(2) + ' Qi';
    }

    return {
        SAVE_KEY_V1,
        SAVE_KEY_V1_BACKUP,
        SAVE_KEY_V2,
        MILESTONES,
        FRENZY_TIERS,
        BUILDINGS_DEF,
        SYNERGIES_DEF,
        SKILLS_DEF,
        VIPS_DEF,
        ACHIEVEMENTS_DEF,
        CONSTELLATION_DEF,
        BLACK_MARKET_DEF,
        CHALLENGES_DEF,
        getState: () => state,
        runtime,
        addResource,
        spendResource,
        getResource,
        addCoins,
        spendCoins,
        tick,
        getDayClock,
        getPhaseModifiers,
        getReputationBonus,
        getChallengeModifiers,
        registerBellClick,
        getClickYield,
        getClickUpgradeCost,
        buyClickUpgrade,
        getFrenzyState,
        getMaxUnlockedFrenzyTier,
        triggerFrenzyBoost,
        getRoomCount,
        getTotalRooms,
        getBuildingCost,
        getMaxAffordable,
        buyBuilding,
        getRoomMilestoneMult,
        getRoomSynergyMult,
        buySynergy,
        buySkill,
        getBuildingGPS,
        getTotalGPS,
        getTotalEctoplasmPS,
        getPrestigeMultiplier,
        getAchievementBonus,
        getRelicBonus,
        getConstellationLevel,
        getConstellationCost,
        getLuckFactor,
        addTempBuff,
        getPendingPrestigeTokens,
        getPendingShards67,
        executePrestige,
        buyConstellationNode,
        toggleAutomator,
        buyBlackMarketItem,
        checkAchievements,
        save,
        load,
        exportSave,
        importSave,
        hardReset,
        formatNumber,
        emit
    };
})();
