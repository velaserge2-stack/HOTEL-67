// Sistema de Historia, 6 Capítulos, Escenas RPG, Lore, Finales y Retratos SVG Low-Poly PS1
window.HotelStory = (function () {
    'use strict';

    // =========================================================================
    // 1. PERSONAJES (sin emojis; estética PS1 / neón)
    // =========================================================================
    const CHARACTERS_DEF = {
        skins: {
            id: 'skins',
            name: 'Sr. Skins',
            role: 'Recepcionista Mapache de 32 Bits',
            color: '#f4a261',
            accent: '#ffe066',
            voicePitch: 1.15,
            bio: 'Jefe de botones, experto en tuberías ficticias y portavoz del ala de mapaches del Hotel 67.'
        },
        bride: {
            id: 'bride',
            name: 'Doña Espectra',
            role: 'La Novia del Piso 13',
            color: '#72efdd',
            accent: '#c77dff',
            voicePitch: 1.32,
            bio: 'Lleva 140 años esperando un vals en el Salón Estelar del Piso 13. Su aura destila ectoplasma puro.'
        },
        zorgon: {
            id: 'zorgon',
            name: 'Auditor Zorgon-IX',
            role: 'Inspector de Andrómeda Resorts',
            color: '#80ed99',
            accent: '#ff4d6d',
            voicePitch: 0.72,
            bio: 'Enviado galáctico con monóculo láser encargado de ejecutar el embargo del Hotel 67 antes del Día 67.'
        },
        grandpa: {
            id: 'grandpa',
            name: 'Don Sesenta y Siete',
            role: 'Abuelo Desaparecido y Arquitecto',
            color: '#ffd166',
            accent: '#ff9f1c',
            voicePitch: 0.86,
            bio: 'Fundador del Hotel 67. Construyó 67 pisos dimensionales sobre un servidor de 32 bits antes de desvanecerse.'
        },
        cat: {
            id: 'cat',
            name: 'Mishi-32',
            role: 'Gato Poligonal del Sótano',
            color: '#ff66d9',
            accent: '#00f5d4',
            voicePitch: 1.48,
            bio: 'Entidad felina renderizada en triángulos puros. Guarda las llaves del código fuente del hotel y recuerda cada ciclo.'
        },
        narrator: {
            id: 'narrator',
            name: 'Crónica del Vestíbulo',
            role: 'Voz del Hotel 67',
            color: '#a8dadc',
            accent: '#e0aaff',
            voicePitch: 0.95,
            bio: 'Los ecos de las paredes art-déco y el zumbido CRT que narran tu gestión.'
        }
    };

    // =========================================================================
    // 2. HELPERS DE ESTADO SEGUROS
    // =========================================================================
    function getStateSafe() {
        if (window.HotelState && typeof window.HotelState.getState === 'function') {
            return window.HotelState.getState();
        }
        return null;
    }

    function ensureStoryState() {
        const s = getStateSafe();
        if (!s) return null;
        if (!s.story) {
            s.story = {
                chapter: 1,
                completedChapters: [],
                triggeredScenes: [],
                currentObjectiveId: 'obj_ch1_1',
                flags: {},
                loreUnlocked: ['lore_01'],
                endingsUnlocked: []
            };
        }
        if (!Array.isArray(s.story.completedChapters)) s.story.completedChapters = [];
        if (!Array.isArray(s.story.triggeredScenes)) s.story.triggeredScenes = [];
        if (!s.story.flags || typeof s.story.flags !== 'object') s.story.flags = {};
        if (!Array.isArray(s.story.loreUnlocked)) s.story.loreUnlocked = ['lore_01'];
        if (!s.story.loreUnlocked.includes('lore_01')) s.story.loreUnlocked.unshift('lore_01');
        if (!Array.isArray(s.story.endingsUnlocked)) s.story.endingsUnlocked = [];
        if (!s.story.chapter || s.story.chapter < 1) s.story.chapter = 1;
        if (!s.story.currentObjectiveId) s.story.currentObjectiveId = 'obj_ch1_1';
        return s;
    }

    function getTotalRoomsCount(s) {
        if (window.HotelState && typeof window.HotelState.getTotalRooms === 'function') {
            return window.HotelState.getTotalRooms();
        }
        if (s && s.rooms && s.rooms.counts) {
            return Object.values(s.rooms.counts).reduce((a, b) => a + (Number(b) || 0), 0);
        }
        return 0;
    }

    function emitEvent(name, detail) {
        if (window.HotelState && typeof window.HotelState.emit === 'function') {
            window.HotelState.emit(name, detail);
            return;
        }
        try {
            window.dispatchEvent(new CustomEvent(name, { detail }));
        } catch (_) {
            // Entorno sin window.dispatchEvent
        }
    }

    function addResourceSafe(type, amount, meta) {
        if (!amount) return;
        if (window.HotelState && typeof window.HotelState.addResource === 'function') {
            window.HotelState.addResource(type, amount, meta || { source: 'story' });
            return;
        }
        const s = getStateSafe();
        if (!s) return;
        if (type === 'coins') {
            s.coins = Math.max(0, (s.coins || 0) + amount);
            if (amount > 0) {
                s.lifetimeEarnings = (s.lifetimeEarnings || 0) + amount;
                s.runEarnings = (s.runEarnings || 0) + amount;
            }
        } else if (type === 'reputation') {
            s.reputation = Math.max(0, (s.reputation || 0) + amount);
            if (amount > 0) s.lifetimeReputation = (s.lifetimeReputation || 0) + amount;
        } else if (type === 'ectoplasm') {
            s.ectoplasm = Math.max(0, (s.ectoplasm || 0) + amount);
            if (amount > 0) s.lifetimeEctoplasm = (s.lifetimeEctoplasm || 0) + amount;
        } else if (type === 'masterKeys') {
            s.masterKeys = Math.max(0, (s.masterKeys || 0) + amount);
            if (amount > 0) s.lifetimeMasterKeys = (s.lifetimeMasterKeys || 0) + amount;
        }
    }

    function unlockFloorSafe(floorId) {
        const s = getStateSafe();
        if (!s || !s.expeditions) return;
        if (!Array.isArray(s.expeditions.unlockedFloors)) s.expeditions.unlockedFloors = [7];
        const floors = Array.isArray(floorId) ? floorId : [floorId];
        floors.forEach(fid => {
            if (!s.expeditions.unlockedFloors.includes(fid)) {
                s.expeditions.unlockedFloors.push(fid);
            }
        });
        s.expeditions.unlockedFloors.sort((a, b) => a - b);
    }

    function saveSafe() {
        if (window.HotelState && typeof window.HotelState.save === 'function') {
            window.HotelState.save();
        }
    }

    // =========================================================================
    // 3. DEFINICIÓN DE 6 CAPÍTULOS Y OBJETIVOS VERIFICABLES
    // =========================================================================
    const CHAPTERS_DEF = [
        {
            id: 1,
            roman: 'I',
            title: 'Check-in en la Ruina',
            subtitle: 'Heredaste el decadente Hotel 67 y una orden de embargo galáctico.',
            introSceneId: 'sc_ch1_intro',
            outroSceneId: 'sc_ch1_outro',
            themeColor: '#ffd166',
            objectives: [
                {
                    id: 'obj_ch1_1',
                    chapter: 1,
                    title: 'Despierta la Campana del Vestíbulo',
                    desc: 'Toca la campana principal 15 veces para reactivar el generador del vestíbulo.',
                    target: 15,
                    getProgress: s => (s.stats && s.stats.totalClicks) || 0,
                    reward: { coins: 150, reputation: 10 },
                    rewardText: '+$150 · +10 Reputación'
                },
                {
                    id: 'obj_ch1_2',
                    chapter: 1,
                    title: 'Reabre las Primeras Habitaciones',
                    desc: 'Restaura y compra 5 habitaciones en total para volver a generar ingresos.',
                    target: 5,
                    getProgress: s => getTotalRoomsCount(s),
                    reward: { coins: 450, reputation: 15, masterKeys: 1, loreId: 'lore_02' },
                    rewardText: '+$450 · +15 Rep · +1 Llave · Lore #02'
                },
                {
                    id: 'obj_ch1_3',
                    chapter: 1,
                    title: 'Hospitalidad de Emergencia',
                    desc: 'Atiende a 3 huéspedes en recepción (o acumula 10 habitaciones activas).',
                    target: 3,
                    getProgress: s => {
                        const served = (s.stats && s.stats.guestsServed) || 0;
                        const roomFallback = Math.floor(getTotalRoomsCount(s) / 3.4);
                        return Math.max(served, roomFallback);
                    },
                    reward: { coins: 1200, reputation: 25, masterKeys: 1, loreId: 'lore_03', unlockFloor: 7 },
                    rewardText: '+$1,200 · +25 Rep · +1 Llave · Lore #03'
                }
            ]
        },
        {
            id: 2,
            roman: 'II',
            title: 'El Sindicato de Mapaches',
            subtitle: 'Huelga de plomería, el primer diario de Don 67 y el Piso 7.',
            introSceneId: 'sc_ch2_intro',
            outroSceneId: 'sc_ch2_outro',
            themeColor: '#f4a261',
            objectives: [
                {
                    id: 'obj_ch2_1',
                    chapter: 2,
                    title: 'Expande el Ala de Servicio',
                    desc: 'Alcanza 12 habitaciones totales para calmar al Sindicato de Mapaches.',
                    target: 12,
                    getProgress: s => getTotalRoomsCount(s),
                    reward: { coins: 4000, reputation: 30, loreId: 'lore_04' },
                    rewardText: '+$4,000 · +30 Rep · Lore #04'
                },
                {
                    id: 'obj_ch2_2',
                    chapter: 2,
                    title: 'Primera Expedición al Piso 7',
                    desc: 'Completa 1 expedición en el ascensor dimensional (el Piso 7 no cuesta llaves).',
                    target: 1,
                    getProgress: s => (s.stats && s.stats.expeditionsCompleted) || 0,
                    reward: { coins: 7500, ectoplasm: 18, masterKeys: 1, loreId: 'lore_05' },
                    rewardText: '+$7,500 · +18 Ectoplasma · +1 Llave · Lore #05'
                },
                {
                    id: 'obj_ch2_3',
                    chapter: 2,
                    title: 'Contención del Caos',
                    desc: 'Supera crisis del hotel o gana minijuegos (2 victorias combinadas).',
                    target: 2,
                    getProgress: s => ((s.stats && s.stats.crisesDefeated) || 0) + ((s.stats && s.stats.minigameWins) || 0),
                    reward: { coins: 15000, reputation: 45, masterKeys: 2, unlockFloor: 13, loreId: 'lore_06' },
                    rewardText: '+$15,000 · +45 Rep · +2 Llaves · Piso 13'
                }
            ]
        },
        {
            id: 3,
            roman: 'III',
            title: 'La Novia del Piso 13',
            subtitle: 'Anomalías fantasmales, cosecha de ectoplasma y un vals eterno.',
            introSceneId: 'sc_ch3_intro',
            outroSceneId: 'sc_ch3_outro',
            themeColor: '#72efdd',
            objectives: [
                {
                    id: 'obj_ch3_1',
                    chapter: 3,
                    title: 'Cosecha de Ectoplasma',
                    desc: 'Acumula 35 unidades de Ectoplasma histórico (noche, fantasmas o expediciones).',
                    target: 35,
                    getProgress: s => Math.max(s.lifetimeEctoplasm || 0, s.ectoplasm || 0),
                    reward: { coins: 40000, reputation: 50, loreId: 'lore_07' },
                    rewardText: '+$40,000 · +50 Rep · Lore #07'
                },
                {
                    id: 'obj_ch3_2',
                    chapter: 3,
                    title: 'Santuario Espectral',
                    desc: 'Alcanza 25 habitaciones en total para estabilizar las anomalías nocturnas.',
                    target: 25,
                    getProgress: s => getTotalRoomsCount(s),
                    reward: { coins: 75000, masterKeys: 2, loreId: 'lore_08' },
                    rewardText: '+$75,000 · +2 Llaves · Lore #08'
                },
                {
                    id: 'obj_ch3_3',
                    chapter: 3,
                    title: 'El Vals del Piso 13',
                    desc: 'Completa la expedición del Piso 13 (o completa 3 expediciones en total).',
                    target: 1,
                    getProgress: s => {
                        const cleared = (s.expeditions && Array.isArray(s.expeditions.clearedFloors) && s.expeditions.clearedFloors.includes(13)) ? 1 : 0;
                        const totalExp = ((s.stats && s.stats.expeditionsCompleted) || 0) >= 3 ? 1 : 0;
                        return Math.max(cleared, totalExp);
                    },
                    reward: { coins: 150000, reputation: 80, ectoplasm: 40, masterKeys: 2, unlockFloor: [21, 33] },
                    rewardText: '+$150K · +80 Rep · +40 Ecto · Pisos 21 y 33'
                }
            ]
        },
        {
            id: 4,
            roman: 'IV',
            title: 'Inspección de Andrómeda',
            subtitle: 'Auditoría de Zorgon-IX, crisis corporativas y expansión estelar.',
            introSceneId: 'sc_ch4_intro',
            outroSceneId: 'sc_ch4_outro',
            themeColor: '#80ed99',
            objectives: [
                {
                    id: 'obj_ch4_1',
                    chapter: 4,
                    title: 'Prestigio Cinco Estrellas',
                    desc: 'Alcanza 220 de Reputación histórica para impresionar a los inspectores.',
                    target: 220,
                    getProgress: s => Math.max(s.lifetimeReputation || 0, s.reputation || 0),
                    reward: { coins: 400000, masterKeys: 2, loreId: 'lore_10' },
                    rewardText: '+$400K · +2 Llaves · Lore #10'
                },
                {
                    id: 'obj_ch4_2',
                    chapter: 4,
                    title: 'A Prueba de Sabotajes',
                    desc: 'Supera 3 crisis del hotel sin perder el control del vestíbulo.',
                    target: 3,
                    getProgress: s => (s.stats && s.stats.crisesDefeated) || 0,
                    reward: { coins: 850000, reputation: 100, ectoplasm: 65, loreId: 'lore_11' },
                    rewardText: '+$850K · +100 Rep · +65 Ecto · Lore #11'
                },
                {
                    id: 'obj_ch4_3',
                    chapter: 4,
                    title: 'Imperio Hotelero',
                    desc: 'Expande el Hotel 67 hasta tener 45 habitaciones en funcionamiento.',
                    target: 45,
                    getProgress: s => getTotalRoomsCount(s),
                    reward: { coins: 2000000, reputation: 120, masterKeys: 3, unlockFloor: 42 },
                    rewardText: '+$2M · +120 Rep · +3 Llaves · Piso 42'
                }
            ]
        },
        {
            id: 5,
            roman: 'V',
            title: 'El Sótano de 32 Bits',
            subtitle: 'Desciende al servidor low-poly donde el Gato Poligonal custodia la realidad.',
            introSceneId: 'sc_ch5_intro',
            outroSceneId: 'sc_ch5_outro',
            themeColor: '#ff66d9',
            objectives: [
                {
                    id: 'obj_ch5_1',
                    chapter: 5,
                    title: 'Coleccionista de Anomalías',
                    desc: 'Consigue 4 reliquias distintas en las expediciones del ascensor.',
                    target: 4,
                    getProgress: s => (s.expeditions && Array.isArray(s.expeditions.relicsOwned)) ? s.expeditions.relicsOwned.length : 0,
                    reward: { coins: 5000000, ectoplasm: 130, loreId: 'lore_12' },
                    rewardText: '+$5M · +130 Ectoplasma · Lore #12'
                },
                {
                    id: 'obj_ch5_2',
                    chapter: 5,
                    title: 'Descenso al Servidor Low-Poly',
                    desc: 'Completa 5 expediciones en total para calibrar el núcleo de 32 bits.',
                    target: 5,
                    getProgress: s => (s.stats && s.stats.expeditionsCompleted) || 0,
                    reward: { coins: 12000000, reputation: 200, masterKeys: 3, loreId: 'lore_13' },
                    rewardText: '+$12M · +200 Rep · +3 Llaves · Lore #13'
                },
                {
                    id: 'obj_ch5_3',
                    chapter: 5,
                    title: 'La Llave del Piso 67',
                    desc: 'Alcanza 67 habitaciones totales para resonar con el plano original de Don 67.',
                    target: 67,
                    getProgress: s => getTotalRoomsCount(s),
                    reward: { coins: 30000000, ectoplasm: 250, masterKeys: 5, unlockFloor: [55, 67], loreId: 'lore_14' },
                    rewardText: '+$30M · +250 Ecto · +5 Llaves · Pisos 55 y 67'
                }
            ]
        },
        {
            id: 6,
            roman: 'VI',
            title: 'La Puerta 67',
            subtitle: 'El último piso se abre. Decide el destino definitivo del Hotel 67.',
            introSceneId: 'sc_ch6_intro',
            outroSceneId: 'sc_ch6_finale',
            themeColor: '#00f5d4',
            objectives: [
                {
                    id: 'obj_ch6_1',
                    chapter: 6,
                    title: 'Resonancia Dimensional',
                    desc: 'Alcanza 670 de Reputación histórica para alinear los 67 pisos.',
                    target: 670,
                    getProgress: s => Math.max(s.lifetimeReputation || 0, s.reputation || 0),
                    reward: { coins: 67000000, masterKeys: 3, loreId: 'lore_15' },
                    rewardText: '+$67M · +3 Llaves · Lore #15'
                },
                {
                    id: 'obj_ch6_2',
                    chapter: 6,
                    title: 'Cruza el Umbral 67',
                    desc: 'Completa la expedición del Piso 67 (o alcanza 100 habitaciones totales).',
                    target: 1,
                    getProgress: s => {
                        const cleared67 = (s.expeditions && Array.isArray(s.expeditions.clearedFloors) && s.expeditions.clearedFloors.includes(67)) ? 1 : 0;
                        const rooms100 = getTotalRoomsCount(s) >= 100 ? 1 : 0;
                        return Math.max(cleared67, rooms100);
                    },
                    reward: { coins: 150000000, reputation: 300, ectoplasm: 300, masterKeys: 5 },
                    rewardText: '+$150M · +300 Rep · +300 Ecto · Desbloquea Final'
                }
            ]
        }
    ];

    // =========================================================================
    // 4. 3 FINALES DISTINTOS (con bonos permanentes para Nuevo Juego+)
    // =========================================================================
    const ENDINGS_DEF = [
        {
            id: 'ending_heart',
            title: 'Final I: El Corazón del Hotel 67',
            subtitle: 'Refugio Eterno de las Almas Perdidas',
            iconName: 'crown',
            color: '#ff6b9d',
            desc: 'Rechazas el embargo de Andrómeda Resorts y transformas la Puerta 67 en un hogar atemporal. Don Sesenta y Siete regresa del plano astral para estrecharte la mano mientras el vestíbulo brilla con calidez infinita.',
            bonusText: 'Bono NG+ Permanente: +25% Reputación · +15% Producción Global',
            bonuses: { repMult: 0.25, coinsMult: 0.15 },
            unlockedHint: 'Elige proteger el alma del hotel al abrir la Puerta 67 en el Capítulo 6.'
        },
        {
            id: 'ending_cosmos',
            title: 'Final II: Ascensión Cósmica',
            subtitle: 'Sede Central de la Constelación 67',
            iconName: 'galaxy',
            color: '#00f5d4',
            desc: 'Das la vuelta a la auditoría: absorbes Andrómeda Resorts y elevas el edificio entero hacia la órbita estelar. El Hotel 67 se convierte en el puerto turístico más legendario del multiverso.',
            bonusText: 'Bono NG+ Permanente: +30% Monedas · +25% Ectoplasma',
            bonuses: { coinsMult: 0.30, ectoplasmMult: 0.25 },
            unlockedHint: 'Elige proyectar el Hotel 67 hacia las estrellas en el Capítulo 6.'
        },
        {
            id: 'ending_chaos67',
            title: 'Final III: Overclock de 32 Bits',
            subtitle: 'Singularidad Low-Poly 67',
            iconName: 'portal',
            color: '#ffd166',
            desc: 'Junto a Mishi-32 y el Sr. Skins conectas el Sótano de 32 Bits directamente con la Puerta 67. La gravedad, los polígonos y las propinas entran en resonancia eterna: bienvenido al caos perfecto.',
            bonusText: 'Bono NG+ Permanente: +35% Poder de Clic · +15% Suerte',
            bonuses: { clickMult: 0.35, luckAdd: 0.15 },
            unlockedHint: 'Elige fusionar el código del Sótano con la Puerta 67 en el Capítulo 6.'
        }
    ];

    // =========================================================================
    // 5. 15 ENTRADAS DE LORE COLECCIONABLES (Diario de Don 67 y Secretos)
    // =========================================================================
    const LORE_DEF = [
        {
            id: 'lore_01',
            num: '01',
            chapter: 1,
            title: 'Testamento en Papel Tapiz',
            author: 'Don Sesenta y Siete',
            category: 'Diario de Don 67',
            content: 'Si estás leyendo esto detrás del mostrador, significa que por fin heredaste el Hotel 67. No te asustes por las grietas: el edificio no tiene siete pisos, sino sesenta y siete apilados en geometría no euclidiana. Toca la campana cuando dudes; ella recuerda el ritmo de mi corazón.',
            secretHint: 'Desbloqueado al llegar al Hotel 67.'
        },
        {
            id: 'lore_02',
            num: '02',
            chapter: 1,
            title: 'Manual de la Campana Resonante',
            author: 'Don Sesenta y Siete',
            category: 'Ingeniería Imposible',
            content: 'La campana del mostrador fue fundida con bronce de 1997 y polvo de cometa. Cada golpe rápido sincroniza el reloj del vestíbulo con la frecuencia 67 Hz. Si encadenas sesenta y siete toques, el tiempo se vuelve dorado por unos segundos.',
            secretHint: 'Completa el segundo objetivo del Capítulo 1.'
        },
        {
            id: 'lore_03',
            num: '03',
            chapter: 1,
            title: 'Cláusula de Embargo 67-B',
            author: 'Andrómeda Resorts',
            category: 'Archivo Corporativo',
            content: 'Notificación oficial: En virtud de la hipoteca intergaláctica firmada en la era de los 32 bits, Andrómeda Resorts se reserva el derecho de demoler el Hotel 67 antes del Día 67, salvo que la gerencia demuestre solvencia cósmica y reputación estelar.',
            secretHint: 'Completa el Capítulo 1.'
        },
        {
            id: 'lore_04',
            num: '04',
            chapter: 2,
            title: 'Acta del Sindicato de Mapaches',
            author: 'Sr. Skins',
            category: 'Memorándum Interno',
            content: 'Artículo 1: Toda taza del vestíbulo deberá ser enjuagada con refresco de lima. Artículo 2: Ningún mapache trabajará en las tuberías sin su corbatín reglamentario. Artículo 3: Si el nuevo heredero nos trata con respeto, defenderemos las calderas hasta el fin del universo.',
            secretHint: 'Expande el Ala de Servicio en el Capítulo 2.'
        },
        {
            id: 'lore_05',
            num: '05',
            chapter: 2,
            title: 'Bitácora del Piso 7',
            author: 'Don Sesenta y Siete',
            category: 'Expediciones',
            content: 'Hoy abrí la compuerta del Piso 7. Las lavadoras industriales giran a contramano de la rotación terrestre y absorben calcetines huérfanos de doce galaxias. Entre el vapor encontré mi vieja taza de lima flotando intacta.',
            secretHint: 'Completa tu primera expedición al Piso 7.'
        },
        {
            id: 'lore_06',
            num: '06',
            chapter: 2,
            title: 'El Ascensor que No Cuenta Bien',
            author: 'Crónica del Vestíbulo',
            category: 'Anomalías',
            content: 'Los huéspedes suelen notar que el panel del ascensor salta del 7 al 13, luego al 21, 33, 42, 55 y 67. No es un error de cableado: los pisos intermedios fueron doblados hacia adentro para ahorrar impuestos municipales.',
            secretHint: 'Supera el cierre del Capítulo 2.'
        },
        {
            id: 'lore_07',
            num: '07',
            chapter: 3,
            title: 'Química del Ectoplasma Nocturno',
            author: 'Don Sesenta y Siete',
            category: 'Alquimia Hotelera',
            content: 'Al caer la noche, las paredes exudan un rocío turquesa que llamamos ectoplasma. No es peligroso: es nostalgia condensada de huéspedes que fueron felices aquí. En la Hora 67, su brillo alcanza el pico cuántico.',
            secretHint: 'Cosecha Ectoplasma en el Capítulo 3.'
        },
        {
            id: 'lore_08',
            num: '08',
            chapter: 3,
            title: 'Invitación al Vals del Piso 13',
            author: 'Doña Espectra',
            category: 'Cartas Espectrales',
            content: 'Prometió volver antes de la medianoche con un ramo de neón. Las lámparas se apagaron hace un siglo, pero la orquesta del gramófono jamás dejó de girar. Si alguien cruza la puerta con corazón sincero, bailaré una última vez.',
            secretHint: 'Estabiliza el Santuario Espectral en el Capítulo 3.'
        },
        {
            id: 'lore_09',
            num: '09',
            chapter: 3,
            title: 'El Pacto de la Novia',
            author: 'Crónica del Vestíbulo',
            category: 'Decisiones',
            content: 'El eco de Doña Espectra quedó entrelazado con tu decisión en el Piso 13. En este hotel, cada huésped recuerda no solo la tarifa de su habitación, sino cómo fue tratado cuando nadie miraba.',
            secretHint: 'Toma tu decisión moral con Doña Espectra al final del Capítulo 3.'
        },
        {
            id: 'lore_10',
            num: '10',
            chapter: 4,
            title: 'Expediente Secreto: Zorgon-IX',
            author: 'Andrómeda Resorts',
            category: 'Archivo Corporativo',
            content: 'Nota confidencial del Consejo: El Auditor Zorgon-IX ha desarrollado una preocupante afición por los cócteles de tubería del Hotel 67. Se recomienda vigilar que su monóculo láser no sea recalibrado para calificar el caos como "encanto vintage".',
            secretHint: 'Alcanza prestigio cinco estrellas en el Capítulo 4.'
        },
        {
            id: 'lore_11',
            num: '11',
            chapter: 4,
            title: 'Protocolo de Crisis del Vestíbulo',
            author: 'Sr. Skins',
            category: 'Memorándum Interno',
            content: 'Cuando se rompen las tuberías espectrales o llueven impuestos galácticos, la regla de Don 67 es simple: nunca sueltes la llave inglesa ni el sentido del humor. Cada crisis superada deja propinas que ningún banco puede igualar.',
            secretHint: 'Supera 3 crisis en el Capítulo 4.'
        },
        {
            id: 'lore_12',
            num: '12',
            chapter: 5,
            title: 'El Disquete Maestro de 1997',
            author: 'Don Sesenta y Siete',
            category: 'Diario de Don 67',
            content: 'Bajo las calderas escondí un servidor de 32 bits refrigerado con ectoplasma. No renderiza videojuegos: renderiza los pasillos del hotel. Por eso a veces las sombras parpadean como un viejo televisor CRT.',
            secretHint: 'Reúne 4 reliquias en el Capítulo 5.'
        },
        {
            id: 'lore_13',
            num: '13',
            chapter: 5,
            title: 'Entrevista con Mishi-32',
            author: 'Don Sesenta y Siete',
            category: 'Diario de Don 67',
            content: 'El Gato Poligonal apareció solo en el código el día que compilé el Piso 55. Ronronea en ondas cuadradas y dice que este hotel ya ha sido salvado antes en otros bucles de tiempo. Le dejé un plato de píxeles dorados.',
            secretHint: 'Completa el descenso al servidor en el Capítulo 5.'
        },
        {
            id: 'lore_14',
            num: '14',
            chapter: 5,
            title: 'Plano de la Puerta 67',
            author: 'Don Sesenta y Siete',
            category: 'Ingeniería Imposible',
            content: 'Sesenta y siete habitaciones vibrando al unísono abren la cerradura del último piso. No desaparecí por accidente, nieto mío: crucé la Puerta 67 para mantener abierto el paso desde el otro lado hasta que estuvieras listo.',
            secretHint: 'Alcanza 67 habitaciones en el Capítulo 5.'
        },
        {
            id: 'lore_15',
            num: '15',
            chapter: 6,
            title: 'El Verdadero Secreto de la Hora 67',
            author: 'Mishi-32',
            category: 'Código Fuente',
            content: 'Cada vez que reinicias el ciclo en la Constelación 67, el edificio conserva tus cicatrices y tus estrellas. El caos trae las monedas, pero el corazón es lo único que impide que los polígonos se deshagan en el vacío.',
            secretHint: 'Alcanza la Resonancia Dimensional en el Capítulo 6.'
        }
    ];

    // =========================================================================
    // 6. ESCENAS RPG / VISUAL NOVEL CON ELECCIONES Y CONSECUENCIAS REALES
    // =========================================================================
    const SCENES_DEF = {
        sc_ch1_intro: {
            id: 'sc_ch1_intro',
            chapter: 1,
            title: 'CAPÍTULO I — CHECK-IN EN LA RUINA',
            urgent: true,
            lines: [
                {
                    speaker: 'narrator',
                    mood: 'mysterious',
                    text: 'La lluvia neón golpea las puertas giratorias del Hotel 67. Tu abuelo, Don Sesenta y Siete, desapareció dejando solo una llave de latón y un vestíbulo que zumba como un monitor CRT.'
                },
                {
                    speaker: 'skins',
                    mood: 'happy',
                    text: '¡Por las tuberías sagradas! ¡El nuevo heredero! Soy el Sr. Skins, recepcionista mapache de 32 bits. ¡Llegaste justo antes de que los fantasmas se llevaran las lámparas!'
                },
                {
                    speaker: 'zorgon',
                    mood: 'angry',
                    text: 'Silencio, roedor. Soy el Auditor Zorgon-IX de Andrómeda Resorts. Este hotel oculta 67 pisos dimensionales sin declarar. Si no demuestras solvencia antes del Día 67, lo embargaremos.'
                },
                {
                    speaker: 'grandpa',
                    mood: 'mysterious',
                    text: '[Holograma grabado] Si escuchas esto, confía en la campana del mostrador. Haz latir el hotel, descubre los pisos sellados... y decide con qué filosofía dirigirás nuestro hogar.'
                }
            ],
            choices: [
                {
                    label: '«Lo reconstruiremos con corazón y hospitalidad.»',
                    hint: '+20 Reputación · +$40 · Estilo Corazón',
                    effects: { reputation: 20, coins: 40, flag: 'style_heart' },
                    reply: {
                        speaker: 'skins',
                        mood: 'happy',
                        text: '¡Esa es la actitud de Don 67! Los huéspedes ya sienten el calor en el vestíbulo. ¡A tocar esa campana!'
                    }
                },
                {
                    label: '«Ganaremos tantas monedas que Andrómeda nos temerá.»',
                    hint: '+$120 · +5 Reputación · Estilo Imperio',
                    effects: { coins: 120, reputation: 5, flag: 'style_hustle' },
                    reply: {
                        speaker: 'zorgon',
                        mood: 'shock',
                        text: 'Ambición corporativa... interesante. Anotaré tu insolencia en mi tabla holográfica.'
                    }
                },
                {
                    label: '«¡Que reine el caos de 32 bits y los mapaches!»',
                    hint: '+1 Llave Maestra · +10 Ectoplasma · Estilo Caos',
                    effects: { masterKeys: 1, ectoplasm: 10, flag: 'style_chaos' },
                    reply: {
                        speaker: 'cat',
                        mood: 'frenzy',
                        text: 'Miau.wav. El servidor del sótano aprueba tu nivel de entropía. Toma esta llave antes de que se pixele.'
                    }
                }
            ]
        },

        sc_ch1_outro: {
            id: 'sc_ch1_outro',
            chapter: 1,
            title: 'EL RECLAMO DE LAS CALDERAS',
            urgent: false,
            lines: [
                {
                    speaker: 'skins',
                    mood: 'shock',
                    text: '¡Jefe, buenas y malas noticias! El vestíbulo ya parece un hotel respetable... pero el Sindicato de Mapaches acaba de declarar huelga en las tuberías del Piso 7.'
                },
                {
                    speaker: 'narrator',
                    mood: 'neutral',
                    text: 'Bajo la alfombra roja descubres un cuaderno quemado: el primer Diario Secreto de Don 67, con un mapa del ascensor marcando el Piso 7.'
                }
            ],
            choices: [
                {
                    label: '«Bajaré a negociar con el Sindicato ahora mismo.»',
                    hint: '+15 Reputación · Avanza al Capítulo II',
                    effects: { reputation: 15, flag: 'ch1_diplomat' },
                    reply: {
                        speaker: 'skins',
                        mood: 'happy',
                        text: '¡Traeré galletas de lima! El Piso 7 nos espera en el ascensor de expediciones.'
                    }
                }
            ]
        },

        sc_ch2_intro: {
            id: 'sc_ch2_intro',
            chapter: 2,
            title: 'CAPÍTULO II — EL SINDICATO DE MAPACHES',
            urgent: true,
            lines: [
                {
                    speaker: 'skins',
                    mood: 'neutral',
                    text: 'Bienvenido a la asamblea extraordinaria de plomería. Los mapaches técnicos exigen mejores suites VIP y permiso para explorar la Lavandería Cuántica del Piso 7.'
                },
                {
                    speaker: 'grandpa',
                    mood: 'happy',
                    text: '[Nota del Diario #1] Recuerda: los mapaches no son plaga, son los únicos mecánicos capaces de ajustar válvulas interdimensionales sin perder la cabeza.'
                }
            ],
            choices: [
                {
                    label: 'Firmar el pacto de refresco de lima y suites VIP',
                    hint: '+35 Reputación · +$500 · Alianza Mapache',
                    effects: { reputation: 35, coins: 500, flag: 'raccoon_ally' },
                    reply: {
                        speaker: 'skins',
                        mood: 'frenzy',
                        text: '¡VIVA LA GERENCIA! ¡El Sindicato declara productividad máxima y te regala el acceso al Piso 7!'
                    }
                },
                {
                    label: 'Retar al líder mapache a un duelo de llaves inglesas',
                    hint: '+1 Llave Maestra · +15 Ectoplasma · Respeto Rudo',
                    effects: { masterKeys: 1, ectoplasm: 15, flag: 'raccoon_rival' },
                    reply: {
                        speaker: 'skins',
                        mood: 'shock',
                        text: '¡Uff, qué temple! Nadie apretaba una válvula así desde Don 67. Te ganaste esta Llave Maestra.'
                    }
                }
            ]
        },

        sc_ch2_outro: {
            id: 'sc_ch2_outro',
            chapter: 2,
            title: 'EL BOTÓN OCULTO DEL PISO 13',
            urgent: false,
            lines: [
                {
                    speaker: 'narrator',
                    mood: 'mysterious',
                    text: 'Con la huelga resuelta y el Piso 7 cartografiado, un botón turquesa se ilumina solo en el ascensor: el número 13 late con una melodía de gramófono.'
                },
                {
                    speaker: 'bride',
                    mood: 'mysterious',
                    text: '¿Alguien ha vuelto a encender las luces del vestíbulo? Hace un siglo que nadie subía a escuchar mi vals...'
                }
            ],
            choices: [
                {
                    label: '«Subiremos al Piso 13 y escucharemos su historia.»',
                    hint: '+20 Ectoplasma · Desbloquea Capítulo III',
                    effects: { ectoplasm: 20, unlockFloor: 13 },
                    reply: {
                        speaker: 'bride',
                        mood: 'happy',
                        text: 'Qué cortesía tan rara en estos tiempos. Te esperaré cuando caiga la noche.'
                    }
                }
            ]
        },

        sc_ch3_intro: {
            id: 'sc_ch3_intro',
            chapter: 3,
            title: 'CAPÍTULO III — LA NOVIA DEL PISO 13',
            urgent: true,
            lines: [
                {
                    speaker: 'bride',
                    mood: 'mysterious',
                    text: 'Soy Doña Espectra. El día de mi boda, el hotel se dobló entre dimensiones y el salón quedó atrapado en un eterno crepúsculo de ectoplasma.'
                },
                {
                    speaker: 'skins',
                    mood: 'shock',
                    text: '¡Jefe, las lecturas de ectoplasma se disparan de noche! Si reunimos suficiente y expedicionamos el Piso 13, podremos estabilizar su anomalía.'
                }
            ],
            choices: [
                {
                    label: '«Prometo ayudarte a encontrar paz, Doña Espectra.»',
                    hint: '+30 Reputación · +15 Ectoplasma',
                    effects: { reputation: 30, ectoplasm: 15, flag: 'bride_promise' },
                    reply: {
                        speaker: 'bride',
                        mood: 'happy',
                        text: 'Eres igual de amable que tu abuelo. Que mi aura ilumine tus noches.'
                    }
                },
                {
                    label: '«Tu ectoplasma vale oro: hagamos negocios espectrales.»',
                    hint: '+$12,000 · +25 Ectoplasma',
                    effects: { coins: 12000, ectoplasm: 25, flag: 'bride_business' },
                    reply: {
                        speaker: 'bride',
                        mood: 'neutral',
                        text: 'Directo al grano... al menos eres honesto. Veremos qué decides al final del vals.'
                    }
                }
            ]
        },

        sc_ch3_outro: {
            id: 'sc_ch3_outro',
            chapter: 3,
            title: 'DECISIÓN MORAL — EL ÚLTIMO VALS',
            urgent: true,
            lines: [
                {
                    speaker: 'bride',
                    mood: 'mysterious',
                    text: 'Has atravesado el Piso 13 y sostenido el peso de mis recuerdos. Ahora el reloj del salón puede romperse... o eternizarse. ¿Qué deseas hacer con mi eco?'
                },
                {
                    speaker: 'narrator',
                    mood: 'mysterious',
                    text: 'Tu decisión quedará grabada en los cimientos del Hotel 67 y alterará el balance entre el Corazón y el Caos.'
                }
            ],
            choices: [
                {
                    label: 'Bailar el último vals y liberar su recuerdo en paz',
                    hint: '+100 Reputación · +40 Ectoplasma · Lore #09 · Corazón',
                    effects: { reputation: 100, ectoplasm: 40, flag: 'bride_freed', loreId: 'lore_09' },
                    reply: {
                        speaker: 'bride',
                        mood: 'happy',
                        text: 'Gracias... por fin siento la música terminar en calma. Dejaré mi bendición en cada huésped que cruces.'
                    }
                },
                {
                    label: 'Nombrarla Anfitriona Eterna y socia del Hotel 67',
                    hint: '+80 Ectoplasma · +2 Llaves Maestras · Lore #09',
                    effects: { ectoplasm: 80, masterKeys: 2, flag: 'bride_host', loreId: 'lore_09' },
                    reply: {
                        speaker: 'bride',
                        mood: 'frenzy',
                        text: '¡Acepto con honores! Si este hotel desafía al tiempo, seré su embajadora en las expediciones.'
                    }
                },
                {
                    label: 'Canalizar su eco al generador de monedas del vestíbulo',
                    hint: '+$250,000 · +120 Ectoplasma · -15 Rep · Lore #09',
                    effects: { coins: 250000, ectoplasm: 120, reputation: -15, flag: 'bride_siphon', loreId: 'lore_09' },
                    reply: {
                        speaker: 'bride',
                        mood: 'angry',
                        text: 'Frío como un auditor de Andrómeda... pero el poder ahora fluye por tus cables. Úsalo bien.'
                    }
                }
            ]
        },

        sc_ch4_intro: {
            id: 'sc_ch4_intro',
            chapter: 4,
            title: 'CAPÍTULO IV — INSPECCIÓN DE ANDRÓMEDA',
            urgent: true,
            lines: [
                {
                    speaker: 'zorgon',
                    mood: 'angry',
                    text: '¡Atención, gerencia primitiva! El plazo del Día 67 se acorta. He iniciado la Auditoría Galáctica de Andrómeda Resorts con nivel de alerta roja.'
                },
                {
                    speaker: 'zorgon',
                    mood: 'neutral',
                    text: 'He enviado crisis simuladas y revisores incógnitos. Demuestra prestigio cinco estrellas, sobrevive a las crisis y expande tus habitaciones... o firmaré la demolición.'
                },
                {
                    speaker: 'skins',
                    mood: 'frenzy',
                    text: '¡No te preocupes, jefe! Si limpiamos las crisis a tiempo, hasta el monóculo de Zorgon va a sacar chispas de admiración.'
                }
            ],
            choices: [
                {
                    label: '«Acepto la auditoría. Prepárate para quedar impresionado.»',
                    hint: '+50 Reputación · +1 Llave Maestra',
                    effects: { reputation: 50, masterKeys: 1, flag: 'audit_accepted' },
                    reply: {
                        speaker: 'zorgon',
                        mood: 'neutral',
                        text: 'Confianza admirable. Que comiencen las pruebas.'
                    }
                },
                {
                    label: '«¿Y si te sirvo un cóctel de tubería mientras miras?»',
                    hint: '+$80,000 · +25 Reputación',
                    effects: { coins: 80000, reputation: 25, flag: 'audit_cocktail' },
                    reply: {
                        speaker: 'zorgon',
                        mood: 'shock',
                        text: 'Esto... ¡esto infringe 14 códigos sanitarios y sabe glorioso! Pero la auditoría continúa.'
                    }
                }
            ]
        },

        sc_ch4_outro: {
            id: 'sc_ch4_outro',
            chapter: 4,
            title: 'VEREDICTO DE ZORGON-IX',
            urgent: true,
            lines: [
                {
                    speaker: 'zorgon',
                    mood: 'shock',
                    text: 'Imposible... Tus libros contables desafían la termodinámica, tus crisis se convierten en espectáculos y los huéspedes se niegan a hacer check-out.'
                },
                {
                    speaker: 'zorgon',
                    mood: 'mysterious',
                    text: 'Debo confesarte algo: Andrómeda no quiere el terreno por sus habitaciones. Quieren el servidor de 32 bits escondido bajo el sótano. ¿Cómo responderás a mi informe?'
                }
            ],
            choices: [
                {
                    label: 'Invitar a Zorgon a desertar y unirse al equipo del Hotel 67',
                    hint: '+120 Reputación · +2 Llaves Maestras · Zorgon Aliado',
                    effects: { reputation: 120, masterKeys: 2, flag: 'zorgon_charmed' },
                    reply: {
                        speaker: 'zorgon',
                        mood: 'happy',
                        text: 'Renuncio a Andrómeda Resorts con efecto inmediato. Mi monóculo láser ahora trabaja para ti.'
                    }
                },
                {
                    label: 'Presentar una auditoría impecable que anule el embargo',
                    hint: '+$1,200,000 · +80 Reputación',
                    effects: { coins: 1200000, reputation: 80, flag: 'zorgon_impressed' },
                    reply: {
                        speaker: 'zorgon',
                        mood: 'neutral',
                        text: 'El embargo queda suspendido indefinidamente. Has ganado el derecho de bajar al Sótano de 32 Bits.'
                    }
                },
                {
                    label: 'Desafiar abiertamente a la flota de Andrómeda',
                    hint: '+150 Ectoplasma · +3 Llaves Maestras',
                    effects: { ectoplasm: 150, masterKeys: 3, flag: 'zorgon_defied' },
                    reply: {
                        speaker: 'zorgon',
                        mood: 'frenzy',
                        text: '¡Ja! Hacía siglos que nadie desafiaba al Consejo. Toma estas llaves confiscadas; las necesitarás abajo.'
                    }
                }
            ]
        },

        sc_ch5_intro: {
            id: 'sc_ch5_intro',
            chapter: 5,
            title: 'CAPÍTULO V — EL SÓTANO DE 32 BITS',
            urgent: true,
            lines: [
                {
                    speaker: 'cat',
                    mood: 'mysterious',
                    text: 'Bienvenido a la capa de polígonos sin textura. Soy Mishi-32. Todo lo que tocas arriba —monedas, fantasmas, estrellas— se compila aquí abajo.'
                },
                {
                    speaker: 'grandpa',
                    mood: 'happy',
                    text: '[Transmisión estable] ¡Por fin llegaste al Sótano! Reúne reliquias, domina las expediciones y levanta 67 habitaciones. Eso forjará la Llave del Piso 67.'
                }
            ],
            choices: [
                {
                    label: 'Acariciar los polígonos de Mishi-32',
                    hint: '+80 Ectoplasma · +1 Llave Maestra · Bendición Felina',
                    effects: { ectoplasm: 80, masterKeys: 1, flag: 'pet_cat' },
                    reply: {
                        speaker: 'cat',
                        mood: 'happy',
                        text: 'Purr_32bit.sfx. Tu suerte acaba de subir en el registro de memoria.'
                    }
                },
                {
                    label: 'Inspeccionar el código fuente de Don 67',
                    hint: '+$2,500,000 · +60 Reputación',
                    effects: { coins: 2500000, reputation: 60, flag: 'read_source' },
                    reply: {
                        speaker: 'cat',
                        mood: 'frenzy',
                        text: 'Cuidado con tocar la variable GRAVITY=67. Pero mira cuántas monedas perdidas había en el caché.'
                    }
                }
            ]
        },

        sc_ch5_outro: {
            id: 'sc_ch5_outro',
            chapter: 5,
            title: 'LA FORJA DE LA LLAVE 67',
            urgent: true,
            lines: [
                {
                    speaker: 'grandpa',
                    mood: 'happy',
                    text: 'Sesenta y siete habitaciones laten al unísono. Escucho la campana desde el otro lado del velo. La Puerta 67 acaba de aparecer en lo más alto del ascensor.'
                },
                {
                    speaker: 'cat',
                    mood: 'mysterious',
                    text: 'Los pisos 55 y 67 están desbloqueados. Cuando estés listo para el desenlace, cruza el umbral y elige qué futuro quieres compilar.'
                }
            ],
            choices: [
                {
                    label: '«Voy por ti, abuelo. Abriré la Puerta 67.»',
                    hint: '+2 Llaves Maestras · Inicia Capítulo VI',
                    effects: { masterKeys: 2, unlockFloor: [55, 67] },
                    reply: {
                        speaker: 'skins',
                        mood: 'happy',
                        text: 'Todo el personal del Hotel 67 está contigo, jefe. ¡Hacia el último piso!'
                    }
                }
            ]
        },

        sc_ch6_intro: {
            id: 'sc_ch6_intro',
            chapter: 6,
            title: 'CAPÍTULO VI — LA PUERTA 67',
            urgent: true,
            lines: [
                {
                    speaker: 'narrator',
                    mood: 'mysterious',
                    text: 'En el piso más alto no hay pasillos, solo un marco de oro y neón suspendido frente a la Constelación 67. El embargo ha sido derrotado, pero el destino del hotel aguarda tu veredicto.'
                },
                {
                    speaker: 'grandpa',
                    mood: 'mysterious',
                    text: 'Alcanza la resonancia final y completa la expedición del Piso 67. Entonces abrirás la puerta y elegirás entre el Corazón, el Cosmos o el Caos 67.'
                }
            ],
            choices: [
                {
                    label: '«Prepararé el hotel para el gran desenlace.»',
                    hint: '+100 Reputación · +100 Ectoplasma',
                    effects: { reputation: 100, ectoplasm: 100 },
                    reply: {
                        speaker: 'grandpa',
                        mood: 'happy',
                        text: 'No importa qué camino elijas, estoy orgulloso de ti.'
                    }
                }
            ]
        },

        sc_ch6_finale: {
            id: 'sc_ch6_finale',
            chapter: 6,
            title: 'DECISIÓN FINAL — TRAS LA PUERTA 67',
            urgent: true,
            lines: [
                {
                    speaker: 'grandpa',
                    mood: 'happy',
                    text: '¡Lo lograste! La Puerta 67 está abierta de par en par. Detrás de este umbral se unen todas las habitaciones, todos los huéspedes y todas las líneas de tiempo del hotel.'
                },
                {
                    speaker: 'skins',
                    mood: 'happy',
                    text: 'El Sindicato de Mapaches, Doña Espectra, Zorgon y Mishi-32 estamos listos. Solo falta tu orden final, gerente.'
                },
                {
                    speaker: 'narrator',
                    mood: 'mysterious',
                    text: 'Elige el destino del Hotel 67. Cada final desbloquea un sello permanente y bonificaciones exclusivas para Nuevo Juego+ (Prestigio).'
                }
            ],
            choices: [
                {
                    label: 'FINAL I: El Corazón del Hotel 67 (Refugio Eterno)',
                    hint: 'Desbloquea ending_heart · +25% Rep y +15% GPS permanente NG+',
                    effects: { endingId: 'ending_heart', reputation: 500, coins: 67000000, flag: 'chosen_heart' },
                    reply: {
                        speaker: 'grandpa',
                        mood: 'happy',
                        text: 'Elegiste el corazón por encima del poder. He vuelto a casa... y el Hotel 67 será un hogar para siempre.'
                    }
                },
                {
                    label: 'FINAL II: Ascensión Cósmica (Imperio Estelar)',
                    hint: 'Desbloquea ending_cosmos · +30% Monedas y +25% Ecto permanente NG+',
                    effects: { endingId: 'ending_cosmos', coins: 200000000, ectoplasm: 500, flag: 'chosen_cosmos' },
                    reply: {
                        speaker: 'zorgon',
                        mood: 'frenzy',
                        text: '¡Magnífico! Andrómeda Resorts firma su rendición. ¡El Hotel 67 despega hacia la Constelación 67!'
                    }
                },
                {
                    label: 'FINAL III: Overclock 67 (Singularidad de 32 Bits)',
                    hint: 'Desbloquea ending_chaos67 · +35% Clics y +15% Suerte permanente NG+',
                    effects: { endingId: 'ending_chaos67', masterKeys: 10, ectoplasm: 670, flag: 'chosen_chaos67' },
                    reply: {
                        speaker: 'cat',
                        mood: 'frenzy',
                        text: '¡COMPILACIÓN COMPLETADA! 67 FPS de puro caos dorado. ¡Nos vemos en el próximo bucle de prestigio!'
                    }
                }
            ]
        },

        sc_ngplus_awakening: {
            id: 'sc_ngplus_awakening',
            chapter: 1,
            title: 'NUEVO JUEGO+ — ECO DEL BUCLE TEMPORAL',
            urgent: false,
            lines: [
                {
                    speaker: 'cat',
                    mood: 'frenzy',
                    text: 'Miau.dll cargado. ¡Ey! Reconozco tu archivo de guardado: ya cruzaste la Constelación 67 antes. Los humanos olvidan los reinicios, pero un gato de 32 bits jamás.'
                },
                {
                    speaker: 'grandpa',
                    mood: 'mysterious',
                    text: 'Bienvenido de vuelta al inicio, veterano. El Mercado Negro de la Constelación y los desafíos ocultos ahora están a tu alcance. ¿Cómo quieres acelerar este ciclo?'
                }
            ],
            choices: [
                {
                    label: 'Aceptar el paquete temporal de Mishi-32',
                    hint: '+2 Llaves Maestras · +50 Ectoplasma · +50 Reputación',
                    effects: { masterKeys: 2, ectoplasm: 50, reputation: 50, flag: 'ngplus_gift_claimed' },
                    reply: {
                        speaker: 'cat',
                        mood: 'happy',
                        text: 'Trato hecho. Prueba desbloquear otro de los 3 Finales en esta vuelta para acumular todos los bonos.'
                    }
                }
            ]
        }
    };

    // =========================================================================
    // 7. FRASES DE LA MASCOTA (CONTEXTUALES Y REACTIVAS A CAPÍTULO Y NG+)
    // =========================================================================
    const MASCOT_LINES = {
        idle: [
            'Sr. Skins: Toca la campana para despertar el vestíbulo y subir el combo.',
            'Sr. Skins: Cada 10, 25, 50 y 67 habitaciones multiplican la producción.',
            'Sr. Skins: Los huéspedes que llegan a recepción dejan Reputación y propinas.',
            'Sr. Skins: ¿Ya probaste el ascensor de Expediciones? El Piso 7 es gratis para empezar.',
            'Sr. Skins: El Sindicato recomienda lavar cada copa con refresco de lima.'
        ],
        click: [
            '¡DING! ¡Ese bronce resuena hasta el Piso 67!',
            '¡Ritmo perfecto! Mantén la racha para encender el Frenesí.',
            '¡Las monedas salen disparadas como confeti de 32 bits!'
        ],
        frenzy: [
            '¡FRENESÍ ACTIVADO! ¡Todo el vestíbulo está vibrando a 67 Hz!',
            '¡CUIDADO CON LA CAMPANA! ¡Está brillando en neón puro!',
            '¡Mishi-32 está bailando sobre el mostrador! ¡Aprovecha el multiplicador!'
        ],
        buy: [
            '¡Nueva habitación lista! Otra puerta dimensional generando dividendos.',
            '¡Excelente inversión! El Auditor Zorgon acaba de sudar frío.',
            '¡Más habitaciones, más caos... y más corazón!'
        ],
        crisis: [
            '¡ALERTA DE CRISIS! ¡Pulsa rápido para estabilizar el hotel y ganar premios!',
            '¡Las tuberías espectrales se descontrolan! ¡A contener la anomalía!'
        ],
        night: [
            'Cayó la noche... los fantasmas dejan Ectoplasma por todo el vestíbulo.',
            'Doña Espectra susurra desde el Piso 13. La noche potencia las anomalías.'
        ],
        cosmic67: [
            '¡HORA 67! ¡Todas las dimensiones están alineadas! ¡Bonos al máximo!',
            '¡El reloj marca las 67:67! ¡Suerte y producción desatadas!'
        ],
        expedition: [
            '¡Ascensor en marcha! Atento al micro-evento a mitad de camino.',
            'Los agentes ya suben por el hueco dimensional. ¡Ojalá traigan una reliquia!'
        ],
        relic: [
            '¡RELIQUIA ENCONTRADA! Equípala en el Museo para activar sus bonos.',
            '¡Qué hallazgo! Don 67 estaría saltando de alegría.'
        ],
        prestige: [
            'La Constelación 67 te espera. Cada ciclo te vuelve exponencialmente más fuerte.',
            '¡Nuevo Juego+! Tus Tokens, Fragmentos y Finales te acompañan en el tiempo.'
        ],
        chapter: [
            '¡Nuevo Capítulo desbloqueado! Revisa el tracker de misión arriba.',
            'La historia del Hotel 67 avanza... ¡cada decisión cuenta!'
        ],
        minigame: [
            '¡Hora de probar suerte en el Casino 67 y las tuberías!',
            'Los minijuegos dan monedas, llaves y victorias para los capítulos.'
        ],
        ngplus: [
            'Mishi-32 dice que en este bucle NG+ el Mercado Negro guarda secretos únicos.',
            '¡Gerente veterano! ¿Irás por un Final distinto en la Puerta 67 esta vez?'
        ]
    };

    // =========================================================================
    // 8. RETRATOS SVG LOW-POLY PS1 / NEÓN (CERO EMOJIS)
    // =========================================================================
    function getMoodColors(charId, mood) {
        const ch = CHARACTERS_DEF[charId] || CHARACTERS_DEF.skins;
        let bg1 = '#121024';
        let bg2 = '#231942';
        let aura = ch.accent;
        if (mood === 'angry') {
            bg1 = '#2a0814';
            bg2 = '#590d22';
            aura = '#ff4d6d';
        } else if (mood === 'frenzy') {
            bg1 = '#2b1800';
            bg2 = '#5a189a';
            aura = '#ffd166';
        } else if (mood === 'mysterious') {
            bg1 = '#081c24';
            bg2 = '#1b1038';
            aura = '#72efdd';
        } else if (mood === 'happy') {
            bg1 = '#10252a';
            bg2 = '#243b55';
            aura = ch.accent;
        } else if (mood === 'shock') {
            bg1 = '#1e1136';
            bg2 = '#3c096c';
            aura = '#00f5d4';
        }
        return { bg1, bg2, aura, main: ch.color, accent: ch.accent };
    }

    function renderEyesAndMouth(mood, eyeColor, mouthColor, yEye, yMouth) {
        let eyes = '';
        let mouth = '';
        if (mood === 'happy') {
            eyes = `
                <polyline points="38,${yEye + 2} 45,${yEye - 5} 52,${yEye + 2}" fill="none" stroke="${eyeColor}" stroke-width="3.5" stroke-linecap="square"/>
                <polyline points="68,${yEye + 2} 75,${yEye - 5} 82,${yEye + 2}" fill="none" stroke="${eyeColor}" stroke-width="3.5" stroke-linecap="square"/>
            `;
            mouth = `<polygon points="48,${yMouth} 72,${yMouth} 66,${yMouth + 9} 54,${yMouth + 9}" fill="${mouthColor}"/>`;
        } else if (mood === 'angry') {
            eyes = `
                <polygon points="37,${yEye - 5} 53,${yEye} 51,${yEye + 5} 39,${yEye + 3}" fill="${eyeColor}"/>
                <polygon points="83,${yEye - 5} 67,${yEye} 69,${yEye + 5} 81,${yEye + 3}" fill="${eyeColor}"/>
            `;
            mouth = `<polyline points="48,${yMouth + 6} 55,${yMouth + 1} 65,${yMouth + 1} 72,${yMouth + 6}" fill="none" stroke="${mouthColor}" stroke-width="3"/>`;
        } else if (mood === 'shock') {
            eyes = `
                <polygon points="45,${yEye - 7} 52,${yEye} 45,${yEye + 7} 38,${yEye}" fill="${eyeColor}"/>
                <polygon points="75,${yEye - 7} 82,${yEye} 75,${yEye + 7} 68,${yEye}" fill="${eyeColor}"/>
                <rect x="43.5" y="${yEye - 1.5}" width="3" height="3" fill="#0b0816"/>
                <rect x="73.5" y="${yEye - 1.5}" width="3" height="3" fill="#0b0816"/>
            `;
            mouth = `<polygon points="55,${yMouth - 1} 65,${yMouth - 1} 67,${yMouth + 8} 53,${yMouth + 8}" fill="${mouthColor}"/>`;
        } else if (mood === 'mysterious') {
            eyes = `
                <polygon points="38,${yEye} 45,${yEye - 3} 52,${yEye} 45,${yEye + 3}" fill="${eyeColor}"/>
                <polygon points="68,${yEye} 75,${yEye - 3} 82,${yEye} 75,${yEye + 3}" fill="${eyeColor}"/>
            `;
            mouth = `<line x1="52" y1="${yMouth + 3}" x2="68" y2="${yMouth + 1}" stroke="${mouthColor}" stroke-width="2.5"/>`;
        } else if (mood === 'frenzy') {
            eyes = `
                <polygon points="45,${yEye - 8} 48,${yEye - 2} 54,${yEye} 48,${yEye + 2} 45,${yEye + 8} 42,${yEye + 2} 36,${yEye} 42,${yEye - 2}" fill="#ffd166"/>
                <polygon points="75,${yEye - 8} 78,${yEye - 2} 84,${yEye} 78,${yEye + 2} 75,${yEye + 8} 72,${yEye + 2} 66,${yEye} 72,${yEye - 2}" fill="#ffd166"/>
            `;
            mouth = `<polygon points="45,${yMouth} 75,${yMouth} 69,${yMouth + 11} 51,${yMouth + 11}" fill="#ff4d6d" stroke="#ffd166" stroke-width="1.5"/>`;
        } else {
            // neutral
            eyes = `
                <polygon points="40,${yEye - 4} 50,${yEye - 4} 51,${yEye + 4} 39,${yEye + 4}" fill="${eyeColor}"/>
                <polygon points="70,${yEye - 4} 80,${yEye - 4} 81,${yEye + 4} 69,${yEye + 4}" fill="${eyeColor}"/>
                <rect x="44" y="${yEye - 2}" width="3" height="3" fill="#0b0816"/>
                <rect x="74" y="${yEye - 2}" width="3" height="3" fill="#0b0816"/>
            `;
            mouth = `<polyline points="51,${yMouth + 2} 60,${yMouth + 5} 69,${yMouth + 2}" fill="none" stroke="${mouthColor}" stroke-width="2.5"/>`;
        }
        return eyes + mouth;
    }

    function getPortraitSVG(charId, mood) {
        const cid = CHARACTERS_DEF[charId] ? charId : 'skins';
        const m = ['neutral', 'happy', 'shock', 'angry', 'mysterious', 'frenzy'].includes(mood) ? mood : 'neutral';
        const c = getMoodColors(cid, m);
        const uid = `p_${cid}_${m}`;
        let bodySvg = '';

        if (cid === 'skins') {
            // Mapache recepcionista low-poly con gorra dorada "67" y corbatín neón
            bodySvg = `
                <!-- Hombros y uniforme -->
                <polygon points="18,118 32,88 88,88 102,118" fill="#5a189a"/>
                <polygon points="48,88 60,118 72,88" fill="#ffe066"/>
                <polygon points="49,95 60,99 49,103" fill="#ff4d6d"/>
                <polygon points="71,95 60,99 71,103" fill="#ff4d6d"/>
                <rect x="57" y="96" width="6" height="6" fill="#ffd166"/>
                <!-- Orejas mapache -->
                <polygon points="24,42 36,20 48,38" fill="#6c757d"/>
                <polygon points="30,38 36,26 42,36" fill="#f4a261"/>
                <polygon points="96,42 84,20 72,38" fill="#6c757d"/>
                <polygon points="90,38 84,26 78,36" fill="#f4a261"/>
                <!-- Cabeza facetada -->
                <polygon points="26,56 36,34 84,34 94,56 80,86 60,92 40,86" fill="#adb5bd"/>
                <polygon points="26,56 60,52 40,86" fill="#8d99ae"/>
                <polygon points="94,56 60,52 80,86" fill="#ced4da"/>
                <!-- Antifaz mapache -->
                <polygon points="30,52 55,48 56,66 34,68" fill="#212529"/>
                <polygon points="90,52 65,48 64,66 86,68" fill="#212529"/>
                <!-- Hocico -->
                <polygon points="48,68 72,68 66,85 54,85" fill="#f8f9fa"/>
                <polygon points="56,69 64,69 60,74" fill="#1a1a2e"/>
                <!-- Gorra de botones "67" -->
                <polygon points="38,34 82,34 76,14 44,14" fill="#ff9f1c"/>
                <polygon points="38,34 82,34 86,39 34,39" fill="#ffd166"/>
                <text x="60" y="29" text-anchor="middle" font-family="monospace" font-size="11" font-weight="900" fill="#1a1a2e">67</text>
                ${renderEyesAndMouth(m, '#ffe066', '#212529', 58, 76)}
            `;
        } else if (cid === 'bride') {
            // Novia Fantasma del Piso 13 con velo etéreo y tiara poligonal
            bodySvg = `
                <!-- Velo espectral -->
                <polygon points="16,118 28,36 60,16 92,36 104,118" fill="rgba(114,239,221,0.22)" stroke="#72efdd" stroke-width="1.5"/>
                <polygon points="26,118 40,84 80,84 94,118" fill="#48bfe3" opacity="0.55"/>
                <!-- Cabeza etérea -->
                <polygon points="36,48 44,32 76,32 84,48 78,80 60,88 42,80" fill="#caf0f8"/>
                <polygon points="36,48 60,46 42,80" fill="#90e0ef"/>
                <!-- Cabello flotante -->
                <polygon points="32,48 38,28 60,24 44,44" fill="#c77dff"/>
                <polygon points="88,48 82,28 60,24 76,44" fill="#9d4edd"/>
                <!-- Tiara low-poly -->
                <polygon points="42,32 48,18 54,28 60,12 66,28 72,18 78,32" fill="#ffd166" stroke="#fff" stroke-width="1"/>
                <!-- Partículas ectoplasma -->
                <polygon points="20,66 24,62 28,66 24,70" fill="#72efdd"/>
                <polygon points="94,54 98,50 102,54 98,58" fill="#c77dff"/>
                ${renderEyesAndMouth(m, '#5e60ce', '#7209b7', 56, 72)}
            `;
        } else if (cid === 'zorgon') {
            // Auditor Alienígena Zorgon-IX con traje, antenas y monóculo láser
            bodySvg = `
                <!-- Traje corporativo Andrómeda -->
                <polygon points="18,118 30,86 90,86 102,118" fill="#1d3557"/>
                <polygon points="48,86 60,114 72,86" fill="#f1faee"/>
                <polygon points="57,88 63,88 65,112 60,117 55,112" fill="#ff4d6d"/>
                <!-- Antenas -->
                <line x1="42" y1="30" x2="32" y2="12" stroke="#80ed99" stroke-width="3"/>
                <polygon points="28,12 32,7 36,12 32,17" fill="#ff4d6d"/>
                <line x1="78" y1="30" x2="88" y2="12" stroke="#80ed99" stroke-width="3"/>
                <polygon points="84,12 88,7 92,12 88,17" fill="#ff4d6d"/>
                <!-- Cabeza alien poligonal -->
                <polygon points="32,48 42,26 78,26 88,48 76,84 60,90 44,84" fill="#80ed99"/>
                <polygon points="32,48 60,44 44,84" fill="#57cc99"/>
                <!-- Tercer ojo frontal -->
                <polygon points="54,37 60,33 66,37 60,41" fill="#ffd166"/>
                <rect x="59" y="36" width="2" height="2" fill="#1a1a2e"/>
                ${renderEyesAndMouth(m, '#1a1a2e', '#1d3557', 56, 73)}
                <!-- Monóculo láser en ojo derecho -->
                <polygon points="66,48 84,48 86,62 64,62" fill="rgba(255,77,109,0.28)" stroke="#ffd166" stroke-width="2"/>
                <line x1="86" y1="58" x2="94" y2="86" stroke="#ffd166" stroke-width="1.2"/>
            `;
        } else if (cid === 'grandpa') {
            // Don Sesenta y Siete: holograma dorado, gafas redondas y bigote low-poly
            bodySvg = `
                <!-- Chaqueta vintage -->
                <polygon points="18,118 32,88 88,88 102,118" fill="#7f4f24"/>
                <polygon points="48,88 60,116 72,88" fill="#ffd166"/>
                <!-- Cabeza cálida -->
                <polygon points="34,50 44,30 76,30 86,50 78,84 60,90 42,84" fill="#f6bd60"/>
                <polygon points="34,50 60,48 42,84" fill="#e9a949"/>
                <!-- Sombrero elegante -->
                <polygon points="24,34 96,34 86,28 34,28" fill="#3d405b"/>
                <polygon points="36,28 84,28 78,12 42,12" fill="#2b2d42"/>
                <rect x="38" y="23" width="44" height="5" fill="#ffd166"/>
                <!-- Gafas holográficas -->
                <polygon points="36,48 55,48 55,62 36,62" fill="rgba(0,245,212,0.25)" stroke="#ffd166" stroke-width="2"/>
                <polygon points="65,48 84,48 84,62 65,62" fill="rgba(0,245,212,0.25)" stroke="#ffd166" stroke-width="2"/>
                <line x1="55" y1="54" x2="65" y2="54" stroke="#ffd166" stroke-width="2"/>
                ${renderEyesAndMouth(m, '#00f5d4', '#582f0e', 55, 76)}
                <!-- Bigote blanco low-poly -->
                <polygon points="36,72 60,67 84,72 78,79 60,74 42,79" fill="#f8f9fa"/>
            `;
        } else if (cid === 'cat') {
            // Gato Poligonal (Mishi-32) estilo PS1 wireframe neón
            bodySvg = `
                <!-- Cuerpo triangular -->
                <polygon points="26,118 40,86 80,86 94,118" fill="#3a0ca3" stroke="#00f5d4" stroke-width="1.5"/>
                <!-- Orejas gigantes low-poly -->
                <polygon points="26,48 28,14 52,34" fill="#ff66d9" stroke="#00f5d4" stroke-width="1.5"/>
                <polygon points="94,48 92,14 68,34" fill="#f72585" stroke="#00f5d4" stroke-width="1.5"/>
                <!-- Cabeza facetada PS1 -->
                <polygon points="26,48 60,32 94,48 84,84 60,92 36,84" fill="#7209b7" stroke="#00f5d4" stroke-width="1.5"/>
                <polygon points="26,48 60,32 60,66" fill="#b5179e" opacity="0.7"/>
                <polygon points="94,48 60,32 60,66" fill="#560bad" opacity="0.7"/>
                <polygon points="36,84 60,66 84,84 60,92" fill="#4cc9f0" opacity="0.35"/>
                <!-- Bigotes láser -->
                <line x1="12" y1="64" x2="34" y2="67" stroke="#00f5d4" stroke-width="2"/>
                <line x1="14" y1="73" x2="34" y2="73" stroke="#ff66d9" stroke-width="2"/>
                <line x1="108" y1="64" x2="86" y2="67" stroke="#00f5d4" stroke-width="2"/>
                <line x1="106" y1="73" x2="86" y2="73" stroke="#ff66d9" stroke-width="2"/>
                <!-- Nariz pixel -->
                <polygon points="56,66 64,66 60,71" fill="#ffd166"/>
                ${renderEyesAndMouth(m, '#00f5d4', '#ffd166', 55, 74)}
            `;
        } else {
            // Narrador: Ojo/Reloj dimensional del Hotel 67
            bodySvg = `
                <polygon points="60,14 102,60 60,106 18,60" fill="none" stroke="${c.aura}" stroke-width="2.5"/>
                <polygon points="60,24 92,60 60,96 28,60" fill="rgba(168,218,220,0.14)" stroke="#e0aaff" stroke-width="1.5"/>
                <circle cx="60" cy="60" r="22" fill="#1a1438" stroke="#ffd166" stroke-width="2.5"/>
                <polygon points="60,44 74,60 60,76 46,60" fill="${c.aura}" opacity="0.85"/>
                <text x="60" y="64" text-anchor="middle" font-family="monospace" font-size="13" font-weight="900" fill="#121024">67</text>
            `;
        }

        const frenzyRing = m === 'frenzy'
            ? `<polygon points="60,4 116,60 60,116 4,60" fill="none" stroke="#ffd166" stroke-width="2" stroke-dasharray="6 4"/>`
            : '';

        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="100%" height="100%" class="h67-portrait-svg" data-char="${cid}" data-mood="${m}">
            <defs>
                <linearGradient id="${uid}_bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="${c.bg1}"/>
                    <stop offset="100%" stop-color="${c.bg2}"/>
                </linearGradient>
                <pattern id="${uid}_scan" width="4" height="4" patternUnits="userSpaceOnUse">
                    <rect width="4" height="1" fill="rgba(255,255,255,0.06)"/>
                </pattern>
            </defs>
            <rect width="120" height="120" rx="10" fill="url(#${uid}_bg)"/>
            <polygon points="0,120 120,0 120,30 30,120" fill="${c.aura}" opacity="0.07"/>
            ${frenzyRing}
            ${bodySvg}
            <rect width="120" height="120" rx="10" fill="url(#${uid}_scan)"/>
            <rect x="2" y="2" width="116" height="116" rx="9" fill="none" stroke="${c.aura}" stroke-width="2.5" opacity="0.85"/>
        </svg>`;
    }

    // =========================================================================
    // 9. LÓGICA DE CAPÍTULOS, OBJETIVOS, TRIGGERS, ELECCIONES Y LORE
    // =========================================================================
    function findChapterById(chapId) {
        return CHAPTERS_DEF.find(c => c.id === chapId) || CHAPTERS_DEF[0];
    }

    function findObjectiveById(objId) {
        for (const ch of CHAPTERS_DEF) {
            for (const obj of ch.objectives) {
                if (obj.id === objId) return { chapter: ch, objective: obj };
            }
        }
        return { chapter: CHAPTERS_DEF[0], objective: CHAPTERS_DEF[0].objectives[0] };
    }

    function getCurrentChapter() {
        const s = ensureStoryState();
        const chapNum = s ? s.story.chapter : 1;
        return findChapterById(chapNum);
    }

    function getCurrentObjective() {
        const s = ensureStoryState();
        if (!s) {
            const first = CHAPTERS_DEF[0].objectives[0];
            return {
                id: first.id,
                chapter: 1,
                chapterTitle: CHAPTERS_DEF[0].title,
                title: first.title,
                desc: first.desc,
                current: 0,
                target: first.target,
                progress: 0,
                completed: false,
                reward: first.reward,
                rewardText: first.rewardText,
                allDone: false
            };
        }

        if (s.story.currentObjectiveId === 'ALL_COMPLETE') {
            const ch6 = CHAPTERS_DEF[CHAPTERS_DEF.length - 1];
            const endingsCount = s.story.endingsUnlocked.length;
            return {
                id: 'ALL_COMPLETE',
                chapter: 6,
                chapterTitle: ch6.title,
                title: endingsCount < 3 ? 'Explora los 3 Finales en Nuevo Juego+' : 'Maestro Absoluto del Hotel 67',
                desc: endingsCount < 3
                    ? `Has desbloqueado ${endingsCount}/3 finales. Usa Prestigio para vivir nuevos ciclos.`
                    : 'Todos los capítulos y finales han sido conquistados. El Hotel 67 es eterno.',
                current: endingsCount,
                target: 3,
                progress: Math.min(1, endingsCount / 3),
                completed: false,
                reward: null,
                rewardText: 'Historia completada',
                allDone: true
            };
        }

        const { chapter, objective } = findObjectiveById(s.story.currentObjectiveId);
        const rawCurrent = Math.max(0, Number(objective.getProgress(s)) || 0);
        const current = Math.min(objective.target, Math.floor(rawCurrent));
        const progress = objective.target > 0 ? Math.min(1, rawCurrent / objective.target) : 1;

        return {
            id: objective.id,
            chapter: chapter.id,
            chapterRoman: chapter.roman,
            chapterTitle: chapter.title,
            title: objective.title,
            desc: objective.desc,
            current,
            target: objective.target,
            progress,
            completed: rawCurrent >= objective.target,
            reward: objective.reward,
            rewardText: objective.rewardText,
            allDone: false
        };
    }

    function applyRewardBundle(reward) {
        if (!reward) return;
        if (reward.coins) addResourceSafe('coins', reward.coins, { source: 'story_objective' });
        if (reward.reputation) addResourceSafe('reputation', reward.reputation, { source: 'story_objective' });
        if (reward.ectoplasm) addResourceSafe('ectoplasm', reward.ectoplasm, { source: 'story_objective' });
        if (reward.masterKeys) addResourceSafe('masterKeys', reward.masterKeys, { source: 'story_objective' });
        if (reward.loreId) unlockLore(reward.loreId);
        if (reward.unlockFloor) unlockFloorSafe(reward.unlockFloor);
        if (reward.flag) {
            const s = ensureStoryState();
            if (s) s.story.flags[reward.flag] = true;
        }
    }

    function triggerSceneIfNew(sceneId, urgent) {
        const s = ensureStoryState();
        if (!s || !SCENES_DEF[sceneId]) return null;
        if (s.story.triggeredScenes.includes(sceneId)) return null;
        s.story.triggeredScenes.push(sceneId);
        const scene = SCENES_DEF[sceneId];
        const payload = {
            sceneId,
            chapter: scene.chapter,
            urgent: typeof urgent === 'boolean' ? urgent : !!scene.urgent
        };
        emitEvent('h67:story-trigger', payload);
        return payload;
    }

    function claimCurrentObjective() {
        const s = ensureStoryState();
        if (!s) return { ok: false, reason: 'no_state' };

        const status = getCurrentObjective();
        if (status.allDone || !status.completed) {
            return { ok: false, reason: 'not_completed' };
        }

        const { chapter, objective } = findObjectiveById(status.id);
        applyRewardBundle(objective.reward);

        const idxInChapter = chapter.objectives.findIndex(o => o.id === objective.id);
        let chapterAdvanced = false;
        let nextSceneId = null;

        if (idxInChapter >= 0 && idxInChapter + 1 < chapter.objectives.length) {
            // Siguiente objetivo dentro del mismo capítulo
            s.story.currentObjectiveId = chapter.objectives[idxInChapter + 1].id;
        } else {
            // Capítulo completado
            if (!s.story.completedChapters.includes(chapter.id)) {
                s.story.completedChapters.push(chapter.id);
            }
            if (chapter.outroSceneId && SCENES_DEF[chapter.outroSceneId]) {
                nextSceneId = chapter.outroSceneId;
                triggerSceneIfNew(chapter.outroSceneId, true);
            }

            const nextChap = CHAPTERS_DEF.find(c => c.id === chapter.id + 1);
            if (nextChap) {
                s.story.chapter = nextChap.id;
                s.story.currentObjectiveId = nextChap.objectives[0].id;
                chapterAdvanced = true;
                emitEvent('h67:chapter-transition', {
                    chapter: nextChap.id,
                    title: nextChap.title,
                    subtitle: nextChap.subtitle
                });
                if (window.AudioSys && typeof window.AudioSys.playSfx === 'function') {
                    window.AudioSys.playSfx('chapter_sting');
                }
            } else {
                // Completó Capítulo 6 (el final se dispara mediante sc_ch6_finale arriba)
                s.story.currentObjectiveId = 'ALL_COMPLETE';
            }
        }

        emitEvent('h67:state-changed', { reason: 'objective_claimed', state: s });
        saveSafe();
        return {
            ok: true,
            claimedId: objective.id,
            reward: objective.reward,
            rewardText: status.rewardText,
            chapterAdvanced,
            newChapter: s.story.chapter,
            nextSceneId
        };
    }

    function checkTriggers() {
        const s = ensureStoryState();
        if (!s) return null;

        // 1. Escena secreta de Nuevo Juego+ si prestige.run >= 2
        const runNum = (s.prestige && s.prestige.run) || 1;
        if (runNum >= 2 && !s.story.triggeredScenes.includes('sc_ngplus_awakening')) {
            return triggerSceneIfNew('sc_ngplus_awakening', false);
        }

        // 2. Intro del capítulo actual si aún no se ha visto
        const chap = getCurrentChapter();
        if (chap && chap.introSceneId && !s.story.triggeredScenes.includes(chap.introSceneId)) {
            return triggerSceneIfNew(chap.introSceneId, chap.id === 1);
        }

        // 3. Si completó los 6 capítulos pero aún no eligió final en esta run
        if (s.story.currentObjectiveId === 'ALL_COMPLETE' && !s.story.triggeredScenes.includes('sc_ch6_finale')) {
            return triggerSceneIfNew('sc_ch6_finale', true);
        }

        return null;
    }

    function getScene(sceneId) {
        const base = SCENES_DEF[sceneId];
        if (!base) return null;

        const s = ensureStoryState();
        const runNum = (s && s.prestige && s.prestige.run) || 1;

        // Clonamos líneas para poder inyectar reactividad en NG+ sin mutar SCENES_DEF
        const lines = base.lines.map(l => {
            const ch = CHARACTERS_DEF[l.speaker] || CHARACTERS_DEF.narrator;
            return {
                speaker: l.speaker,
                speakerName: ch.name,
                speakerRole: ch.role,
                speakerColor: ch.color,
                mood: l.mood || 'neutral',
                text: l.text
            };
        });

        // Diálogo reactivo de Nuevo Juego+ (Run >= 2)
        if (runNum >= 2 && sceneId === 'sc_ch1_intro') {
            lines.push({
                speaker: 'cat',
                speakerName: CHARACTERS_DEF.cat.name,
                speakerRole: CHARACTERS_DEF.cat.role,
                speakerColor: CHARACTERS_DEF.cat.color,
                mood: 'mysterious',
                text: `[Eco de Ciclo #${runNum}] Miau... Otra vez el Día 1. Conservo tus memorias de la Constelación 67 en mi caché. Esta vez seremos aún más rápidos.`
            });
        } else if (runNum >= 2 && sceneId === 'sc_ch6_finale') {
            const doneCount = (s && s.story && s.story.endingsUnlocked) ? s.story.endingsUnlocked.length : 0;
            lines.push({
                speaker: 'grandpa',
                speakerName: CHARACTERS_DEF.grandpa.name,
                speakerRole: CHARACTERS_DEF.grandpa.role,
                speakerColor: CHARACTERS_DEF.grandpa.color,
                mood: 'mysterious',
                text: `[Ciclo #${runNum}] Ya conoces ${doneCount} de los 3 desenlaces posibles. Cada final que desbloquees suma su bono permanente a tu legado.`
            });
        }

        return {
            id: base.id,
            chapter: base.chapter,
            title: base.title,
            urgent: !!base.urgent,
            lines,
            choices: (base.choices || []).map((ch, idx) => ({
                index: idx,
                label: ch.label,
                hint: ch.hint || '',
                effects: ch.effects || {},
                reply: ch.reply || null
            }))
        };
    }

    function applyChoice(sceneId, choiceIdx) {
        const s = ensureStoryState();
        const base = SCENES_DEF[sceneId];
        if (!s || !base) return { ok: false, reason: 'invalid_scene' };

        const choices = base.choices || [];
        const choice = choices[choiceIdx];
        if (!choice) return { ok: false, reason: 'invalid_choice' };

        const fx = choice.effects || {};
        const applied = {};

        if (fx.coins) {
            addResourceSafe('coins', fx.coins, { source: 'story_choice' });
            applied.coins = fx.coins;
        }
        if (fx.reputation) {
            addResourceSafe('reputation', fx.reputation, { source: 'story_choice' });
            applied.reputation = fx.reputation;
        }
        if (fx.ectoplasm) {
            addResourceSafe('ectoplasm', fx.ectoplasm, { source: 'story_choice' });
            applied.ectoplasm = fx.ectoplasm;
        }
        if (fx.masterKeys) {
            addResourceSafe('masterKeys', fx.masterKeys, { source: 'story_choice' });
            applied.masterKeys = fx.masterKeys;
        }
        if (fx.flag) {
            s.story.flags[fx.flag] = true;
            applied.flag = fx.flag;
        }
        if (fx.loreId) {
            unlockLore(fx.loreId);
            applied.loreId = fx.loreId;
        }
        if (fx.unlockFloor) {
            unlockFloorSafe(fx.unlockFloor);
            applied.unlockFloor = fx.unlockFloor;
        }

        let endingUnlocked = null;
        if (fx.endingId) {
            const endDef = ENDINGS_DEF.find(e => e.id === fx.endingId);
            if (endDef) {
                if (!s.story.endingsUnlocked.includes(endDef.id)) {
                    s.story.endingsUnlocked.push(endDef.id);
                }
                endingUnlocked = endDef;
                applied.endingId = endDef.id;
            }
        }

        if (!s.story.triggeredScenes.includes(sceneId)) {
            s.story.triggeredScenes.push(sceneId);
        }

        emitEvent('h67:state-changed', { reason: 'story_choice', sceneId, choiceIdx, state: s });
        saveSafe();

        let replyObj = null;
        if (choice.reply) {
            const ch = CHARACTERS_DEF[choice.reply.speaker] || CHARACTERS_DEF.narrator;
            replyObj = {
                speaker: choice.reply.speaker,
                speakerName: ch.name,
                mood: choice.reply.mood || 'neutral',
                text: choice.reply.text
            };
        }

        return {
            ok: true,
            sceneId,
            choiceIdx,
            choiceLabel: choice.label,
            reply: replyObj,
            effectsApplied: applied,
            endingUnlocked
        };
    }

    function unlockLore(loreId) {
        const s = ensureStoryState();
        if (!s) return false;
        const exists = LORE_DEF.some(l => l.id === loreId);
        if (!exists) return false;
        if (s.story.loreUnlocked.includes(loreId)) return false;
        s.story.loreUnlocked.push(loreId);
        emitEvent('h67:state-changed', { reason: 'lore_unlocked', loreId, state: s });
        saveSafe();
        return true;
    }

    function getLoreEntries() {
        const s = ensureStoryState();
        const unlockedSet = new Set((s && s.story && s.story.loreUnlocked) || ['lore_01']);
        return LORE_DEF.map(entry => ({
            ...entry,
            unlocked: unlockedSet.has(entry.id)
        }));
    }

    function getEndings() {
        const s = ensureStoryState();
        const unlockedSet = new Set((s && s.story && s.story.endingsUnlocked) || []);
        return ENDINGS_DEF.map(ending => ({
            ...ending,
            unlocked: unlockedSet.has(ending.id)
        }));
    }

    function getMascotLine(category) {
        const s = ensureStoryState();
        const runNum = (s && s.prestige && s.prestige.run) || 1;
        let pool = MASCOT_LINES[category] || MASCOT_LINES.idle;
        if (category === 'idle' && runNum >= 2 && Math.random() < 0.35) {
            pool = MASCOT_LINES.ngplus;
        }
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function init() {
        ensureStoryState();
    }

    return {
        CHAPTERS_DEF,
        CHARACTERS_DEF,
        SCENES_DEF,
        LORE_DEF,
        ENDINGS_DEF,
        init,
        getCurrentChapter,
        getCurrentObjective,
        claimCurrentObjective,
        checkTriggers,
        getScene,
        applyChoice,
        getLoreEntries,
        unlockLore,
        getEndings,
        getPortraitSVG,
        getMascotLine
    };
})();
