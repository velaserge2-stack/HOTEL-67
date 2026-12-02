// Sistema de Expediciones por Ascensor Dimensional (7 Pisos), 4 Agentes, Micro-Eventos y Museo de 14 Reliquias
window.HotelExpeditions = (function () {
    'use strict';

    // =========================================================================
    // 1. DEFINICIÓN DE 7 PISOS SELLADOS (7, 13, 21, 33, 42, 55, 67)
    // =========================================================================
    const FLOORS_DEF = [
        {
            id: 7,
            floorNum: 7,
            name: 'Piso 7 — Lavandería de Calcetines Perdidos',
            shortName: 'Piso 7: Lavandería',
            theme: 'Secadoras cuánticas donde terminan todos los calcetines huérfanos y monedas sueltas del universo.',
            iconName: 'pipes',
            color: '#4cc9f0',
            durationSec: 25,
            keyCost: 0,
            chapterReq: 1,
            danger: 1,
            rewards: {
                coinsBase: 550,
                gpsSecBonus: 25,
                reputation: 15,
                ectoplasm: 10,
                masterKeysChance: 0.40
            },
            relicChance: 0.55,
            relicPool: ['rel_lime_mug', 'rel_sock_compass', 'rel_raccoon_badge', 'rel_brass_bell'],
            loreReward: 'lore_05'
        },
        {
            id: 13,
            floorNum: 13,
            name: 'Piso 13 — Salón de Baile de la Novia',
            shortName: 'Piso 13: Salón Espectral',
            theme: 'Un salón art-déco congelado en un vals eterno. El aire brilla con ectoplasma turquesa.',
            iconName: 'ghost',
            color: '#72efdd',
            durationSec: 35,
            keyCost: 1,
            chapterReq: 2,
            danger: 2,
            rewards: {
                coinsBase: 4500,
                gpsSecBonus: 35,
                reputation: 35,
                ectoplasm: 28,
                masterKeysChance: 0.45
            },
            relicChance: 0.52,
            relicPool: ['rel_ecto_key', 'rel_bride_veil', 'rel_ps1_floppy', 'rel_brass_bell'],
            loreReward: 'lore_08'
        },
        {
            id: 21,
            floorNum: 21,
            name: 'Piso 21 — Casino Gravitatorio Mapache',
            shortName: 'Piso 21: Casino Clandestino',
            theme: 'Ruletas flotantes operadas por mapaches con gafas oscuras y fichas de neón.',
            iconName: 'slots',
            color: '#ffd166',
            durationSec: 45,
            keyCost: 2,
            chapterReq: 3,
            danger: 2,
            rewards: {
                coinsBase: 28000,
                gpsSecBonus: 45,
                reputation: 55,
                ectoplasm: 35,
                masterKeysChance: 0.50
            },
            relicChance: 0.50,
            relicPool: ['rel_loaded_dice', 'rel_ps1_floppy', 'rel_raccoon_badge', 'rel_cosmic_ledger'],
            loreReward: null
        },
        {
            id: 33,
            floorNum: 33,
            name: 'Piso 33 — Invernadero de Ectoplasma Neón',
            shortName: 'Piso 33: Invernadero',
            theme: 'Botánica fluorescente alimentada por nostalgia condensada y relámpagos violeta.',
            iconName: 'flask',
            color: '#c77dff',
            durationSec: 55,
            keyCost: 2,
            chapterReq: 3,
            danger: 3,
            rewards: {
                coinsBase: 140000,
                gpsSecBonus: 55,
                reputation: 75,
                ectoplasm: 75,
                masterKeysChance: 0.55
            },
            relicChance: 0.50,
            relicPool: ['rel_neon_bonsai', 'rel_ecto_key', 'rel_bride_veil', 'rel_zorgon_monocle'],
            loreReward: null
        },
        {
            id: 42,
            floorNum: 42,
            name: 'Piso 42 — Archivo Corporativo de Andrómeda',
            shortName: 'Piso 42: Archivo Galáctico',
            theme: 'Bóveda láser con expedientes interestelares, impuestos cuánticos y sellos de Zorgon.',
            iconName: 'alien',
            color: '#80ed99',
            durationSec: 65,
            keyCost: 3,
            chapterReq: 4,
            danger: 4,
            rewards: {
                coinsBase: 900000,
                gpsSecBonus: 70,
                reputation: 130,
                ectoplasm: 90,
                masterKeysChance: 0.65
            },
            relicChance: 0.52,
            relicPool: ['rel_zorgon_monocle', 'rel_cosmic_ledger', 'rel_loaded_dice', 'rel_grandpa_pocketwatch'],
            loreReward: 'lore_10'
        },
        {
            id: 55,
            floorNum: 55,
            name: 'Piso 55 — Sótano Invertido de 32 Bits',
            shortName: 'Piso 55: Servidor PS1',
            theme: 'Pasillos wireframe sin textura donde corren los polígonos originales de 1997.',
            iconName: 'arcade',
            color: '#ff66d9',
            durationSec: 75,
            keyCost: 4,
            chapterReq: 5,
            danger: 4,
            rewards: {
                coinsBase: 8500000,
                gpsSecBonus: 90,
                reputation: 200,
                ectoplasm: 170,
                masterKeysChance: 0.72
            },
            relicChance: 0.58,
            relicPool: ['rel_cat_cartridge', 'rel_neon_bonsai', 'rel_grandpa_pocketwatch', 'rel_ps1_floppy'],
            loreReward: 'lore_12'
        },
        {
            id: 67,
            floorNum: 67,
            name: 'Piso 67 — La Puerta 67',
            shortName: 'Piso 67: Núcleo Dimensional',
            theme: 'La cámara dorada en la cima del multiverso donde aguardan los secretos finales de Don 67.',
            iconName: 'portal',
            color: '#00f5d4',
            durationSec: 90,
            keyCost: 5,
            chapterReq: 6,
            danger: 5,
            rewards: {
                coinsBase: 67000000,
                gpsSecBonus: 130,
                reputation: 360,
                ectoplasm: 320,
                masterKeysChance: 0.85
            },
            relicChance: 0.70,
            relicPool: ['rel_door67_heart', 'rel_grandpa_pocketwatch', 'rel_cat_cartridge', 'rel_zorgon_monocle'],
            loreReward: 'lore_15'
        }
    ];

    // =========================================================================
    // 2. DEFINICIÓN DE 4 AGENTES (skins, bride, zorgon, cat)
    // =========================================================================
    const AGENTS_DEF = [
        {
            id: 'skins',
            name: 'Sr. Skins',
            role: 'Velocista de Montacargas',
            desc: 'Expediciones 25% más rápidas y +20% monedas obtenidas.',
            iconName: 'raccoon',
            color: '#f4a261',
            bonuses: {
                speedMult: 1.25,
                coinsMult: 1.20,
                repMult: 1.0,
                ectoplasmMult: 1.0,
                relicChanceAdd: 0.0,
                dangerReduce: 0,
                keyChanceAdd: 0.0
            }
        },
        {
            id: 'bride',
            name: 'Doña Espectra',
            role: 'Medium del Ectoplasma',
            desc: '+65% Ectoplasma, +20% Reputación y reduce en 1 el peligro.',
            iconName: 'ghost',
            color: '#72efdd',
            bonuses: {
                speedMult: 1.0,
                coinsMult: 1.0,
                repMult: 1.20,
                ectoplasmMult: 1.65,
                relicChanceAdd: 0.05,
                dangerReduce: 1,
                keyChanceAdd: 0.0
            }
        },
        {
            id: 'zorgon',
            name: 'Auditor Zorgon-IX',
            role: 'Blindaje Corporativo',
            desc: 'Reduce el peligro en 2 niveles, +35% Reputación y +12% prob. de Llave.',
            iconName: 'alien',
            color: '#80ed99',
            bonuses: {
                speedMult: 0.95,
                coinsMult: 1.10,
                repMult: 1.35,
                ectoplasmMult: 1.0,
                relicChanceAdd: 0.0,
                dangerReduce: 2,
                keyChanceAdd: 0.12
            }
        },
        {
            id: 'cat',
            name: 'Mishi-32',
            role: 'Rastreador de Reliquias',
            desc: '+22% probabilidad de Reliquia, +10% velocidad y olfato para cofres.',
            iconName: 'cat',
            color: '#ff66d9',
            bonuses: {
                speedMult: 1.10,
                coinsMult: 1.10,
                repMult: 1.0,
                ectoplasmMult: 1.15,
                relicChanceAdd: 0.22,
                dangerReduce: 0,
                keyChanceAdd: 0.05
            }
        }
    ];

    // =========================================================================
    // 3. DEFINICIÓN DE 14 RELIQUIAS EQUIPABLES (iconName válido de HotelIcons)
    // =========================================================================
    const RELICS_DEF = [
        {
            id: 'rel_lime_mug',
            name: 'Taza de Lima Eterna',
            rarity: 'common',
            iconName: 'cocktail',
            desc: '+12% Monedas · +10% Poder de Clic',
            flavor: 'Siempre fría, siempre efervescente. El orgullo del Sindicato de Mapaches.',
            bonuses: { coinsMult: 0.12, clickMult: 0.10 }
        },
        {
            id: 'rel_sock_compass',
            name: 'Brújula de Calcetín Huérfano',
            rarity: 'common',
            iconName: 'pipes',
            desc: '+15% Velocidad de Expedición · +4% Suerte',
            flavor: 'Apunta infaliblemente hacia donde caen las monedas detrás de los muebles.',
            bonuses: { expeditionSpeed: 0.15, luckAdd: 0.04 }
        },
        {
            id: 'rel_raccoon_badge',
            name: 'Insignia del Sindicato Mapache',
            rarity: 'common',
            iconName: 'raccoon',
            desc: '+15% Monedas · Crisis 10% más lentas',
            flavor: 'Garantiza asistencia técnica prioritaria en cualquier fuga dimensional.',
            bonuses: { coinsMult: 0.15, crisisSlow: 0.10 }
        },
        {
            id: 'rel_brass_bell',
            name: 'Campana de Latón Resonante',
            rarity: 'common',
            iconName: 'bell',
            desc: '+24% Poder de Clic',
            flavor: 'Un eco metálico del prototipo original que usó Don 67 en 1997.',
            bonuses: { clickMult: 0.24 }
        },
        {
            id: 'rel_ps1_floppy',
            name: 'Disquete PS1 de Don 67',
            rarity: 'rare',
            iconName: 'save',
            desc: '+25% Monedas · +18% Velocidad de Expedición',
            flavor: 'Etiqueta escrita a mano: "NO BORRAR — PLANOS DEL PISO 67 (FINAL_V2)".',
            bonuses: { coinsMult: 0.25, expeditionSpeed: 0.18 }
        },
        {
            id: 'rel_ecto_key',
            name: 'Llave de Ectoplasma',
            rarity: 'rare',
            iconName: 'masterKey',
            desc: '+35% Ectoplasma · +12% Reputación',
            flavor: 'Se enfría al tacto y abre cerraduras que todavía no han sido construidas.',
            bonuses: { ectoplasmMult: 0.35, repMult: 0.12 }
        },
        {
            id: 'rel_bride_veil',
            name: 'Velo de Vals Estelar',
            rarity: 'rare',
            iconName: 'ghost',
            desc: '+30% Ectoplasma · +25% Reputación',
            flavor: 'Tejido con hilos de luz del Piso 13; tranquiliza a los huéspedes más exigentes.',
            bonuses: { ectoplasmMult: 0.30, repMult: 0.25 }
        },
        {
            id: 'rel_loaded_dice',
            name: 'Dado Cargado del Piso 21',
            rarity: 'rare',
            iconName: 'slots',
            desc: '+12% Suerte · +18% Monedas',
            flavor: 'Tiene seis caras, pero de algún modo siempre cae en 6.7.',
            bonuses: { luckAdd: 0.12, coinsMult: 0.18 }
        },
        {
            id: 'rel_zorgon_monocle',
            name: 'Monóculo de Zorgon',
            rarity: 'epic',
            iconName: 'alien',
            desc: '+40% Reputación · Crisis 25% más lentas',
            flavor: 'Escanea a cada visitante y corrige errores de servicio antes de que ocurran.',
            bonuses: { repMult: 0.40, crisisSlow: 0.25 }
        },
        {
            id: 'rel_cat_cartridge',
            name: 'Cartucho 32-Bit del Gato',
            rarity: 'epic',
            iconName: 'cat',
            desc: '+45% Poder de Clic · +14% Suerte',
            flavor: 'Si lo soplas suavemente, duplica los polígonos de tus propinas.',
            bonuses: { clickMult: 0.45, luckAdd: 0.14 }
        },
        {
            id: 'rel_neon_bonsai',
            name: 'Bonsái de Ectoplasma Neón',
            rarity: 'epic',
            iconName: 'flask',
            desc: '+55% Ectoplasma · +25% Monedas',
            flavor: 'Florece cada medianoche con pétalos de fósforo verde CRT.',
            bonuses: { ectoplasmMult: 0.55, coinsMult: 0.25 }
        },
        {
            id: 'rel_cosmic_ledger',
            name: 'Libro Mayor de Andrómeda',
            rarity: 'epic',
            iconName: 'star',
            desc: '+45% Monedas · +30% Reputación',
            flavor: 'Convierte multas galácticas en intereses compuestos a tu favor.',
            bonuses: { coinsMult: 0.45, repMult: 0.30 }
        },
        {
            id: 'rel_grandpa_pocketwatch',
            name: 'Reloj de Bolsillo de Don 67',
            rarity: 'mythic',
            iconName: 'grandpa',
            desc: '+50% Monedas · +35% Vel. Expedición · Crisis 30% más lentas',
            flavor: 'Su segundero avanza 67 tics por minuto. Lleva grabadas tus iniciales.',
            bonuses: { coinsMult: 0.50, expeditionSpeed: 0.35, crisisSlow: 0.30 }
        },
        {
            id: 'rel_door67_heart',
            name: 'Núcleo de la Puerta 67',
            rarity: 'mythic',
            iconName: 'portal',
            desc: '+67% Monedas · +67% Clics · +67% Ectoplasma · +40% Rep · +17% Suerte',
            flavor: 'Un fragmento vivo del umbral dimensional donde conviven el caos y el corazón.',
            bonuses: { coinsMult: 0.67, clickMult: 0.67, repMult: 0.40, ectoplasmMult: 0.67, luckAdd: 0.17 }
        }
    ];

    // =========================================================================
    // 4. MICRO-EVENTOS INTERACTIVOS EN RUTA (~50% DE EXPEDICIÓN)
    // =========================================================================
    const ROUTE_EVENTS_DEF = [
        {
            id: 'ev_cursed_chest',
            title: 'Cofre Maldito del Pasillo',
            iconName: 'relic',
            desc: 'Un baúl de terciopelo con candado ectoplasmático vibra frente al ascensor. Promete tesoros... o una trampa temporal.',
            choices: [
                {
                    label: 'Forzar el candado sin dudar',
                    hint: 'Alto riesgo: +25% prob. Reliquia y +50% Monedas, o +8s de retraso',
                    risk: 'high',
                    resolve: (danger) => {
                        const chance = Math.max(0.45, 0.78 - danger * 0.06);
                        if (Math.random() < chance) {
                            return {
                                success: true,
                                outcomeText: '¡El candado cedió con un destello dorado! +50% monedas y +25% prob. de reliquia.',
                                mods: { coinsMult: 1.5, relicAdd: 0.25 }
                            };
                        }
                        return {
                            success: false,
                            outcomeText: '¡Una nube de vapor temporal ralentizó al agente! +8s de viaje, pero rescató +12 Ectoplasma.',
                            mods: { timePenaltySec: 8, bonusEctoplasm: 12 }
                        };
                    }
                },
                {
                    label: 'Inspeccionar con cautela y recoger lo suelto',
                    hint: 'Seguro: +25% Monedas y +10 Reputación',
                    risk: 'safe',
                    resolve: () => ({
                        success: true,
                        outcomeText: 'Extracción limpia sin activar la trampa: +25% monedas y +10 Reputación.',
                        mods: { coinsMult: 1.25, bonusRep: 10 }
                    })
                },
                {
                    label: 'Sellar la maldición y absorber su energía',
                    hint: 'Medio: +45% Ectoplasma y acelera 4s',
                    risk: 'medium',
                    resolve: () => ({
                        success: true,
                        outcomeText: 'El aura fue canalizada en el ascensor: +45% Ectoplasma y -4s de viaje.',
                        mods: { ectoMult: 1.45, timePenaltySec: -4 }
                    })
                }
            ]
        },
        {
            id: 'ev_elevator_riddle',
            title: 'Acertijo del Ascensor Parlante',
            iconName: 'quest',
            desc: 'El panel del ascensor se detiene y pregunta con voz sintetizada: «¿Qué número abre los 67 mundos sin llave?»',
            choices: [
                {
                    label: 'Responder «67» con convicción',
                    hint: 'Seguro: Acelera 6s y +30% Monedas',
                    risk: 'safe',
                    resolve: () => ({
                        success: true,
                        outcomeText: '¡DING! Respuesta canónica. El ascensor activa el turbo: -6s de viaje y +30% monedas.',
                        mods: { coinsMult: 1.3, timePenaltySec: -6 }
                    })
                },
                {
                    label: 'Pulsar todos los botones a la vez',
                    hint: 'Caótico: Posible +1 Llave Maestra y +20% Reliquia, o desvío de +7s',
                    risk: 'high',
                    resolve: (danger) => {
                        const chance = Math.max(0.45, 0.72 - danger * 0.05);
                        if (Math.random() < chance) {
                            return {
                                success: true,
                                outcomeText: '¡Atajo secreto desbloqueado! +1 Llave Maestra instantánea y +20% prob. de reliquia.',
                                mods: { bonusKeys: 1, relicAdd: 0.20 }
                            };
                        }
                        return {
                            success: false,
                            outcomeText: 'El ascensor pasó por el piso de lavandería inversa: +7s de viaje.',
                            mods: { timePenaltySec: 7 }
                        };
                    }
                }
            ]
        },
        {
            id: 'ev_ghost_bargain',
            title: 'Negociación con Fantasma VIP',
            iconName: 'ghost',
            desc: 'Un caballero espectral bloquea la puerta con una maleta llena de reliquias y pide un favor de hospitalidad.',
            choices: [
                {
                    label: 'Ofrecerle una suite gratis en el vestíbulo',
                    hint: 'Corazón: +35 Reputación y +18% prob. Reliquia',
                    risk: 'safe',
                    resolve: () => ({
                        success: true,
                        outcomeText: 'El fantasma se inclina agradecido: +35 Reputación y +18% prob. de reliquia.',
                        mods: { bonusRep: 35, relicAdd: 0.18 }
                    })
                },
                {
                    label: 'Intercambiar chismes del Piso 13 por Ectoplasma',
                    hint: 'Medio: +60% Ectoplasma',
                    risk: 'medium',
                    resolve: () => ({
                        success: true,
                        outcomeText: 'Conversación fascinante. El huésped dejó un frasco rebosante: +60% Ectoplasma.',
                        mods: { ectoMult: 1.6 }
                    })
                },
                {
                    label: 'Apostar su maleta a cara o cruz',
                    hint: 'Riesgo: +80% Monedas y +25% Reliquia, o -20% Monedas',
                    risk: 'high',
                    resolve: (danger) => {
                        const chance = Math.max(0.42, 0.74 - danger * 0.06);
                        if (Math.random() < chance) {
                            return {
                                success: true,
                                outcomeText: '¡La moneda cayó de canto! +80% monedas y +25% prob. de reliquia.',
                                mods: { coinsMult: 1.8, relicAdd: 0.25 }
                            };
                        }
                        return {
                            success: false,
                            outcomeText: 'El fantasma ganó con una sonrisa victoriana: -20% monedas en esta expedición.',
                            mods: { coinsMult: 0.8 }
                        };
                    }
                }
            ]
        },
        {
            id: 'ev_ps1_terminal',
            title: 'Terminal de 32 Bits Corrupto',
            iconName: 'arcade',
            desc: 'Un monitor CRT en el pasillo parpadea con líneas de código de Don 67 y paquetes de datos sueltos.',
            choices: [
                {
                    label: 'Ejecutar comando OVERCLOCK_67.EXE',
                    hint: 'Riesgo: -8s de viaje y +55% Monedas, o reinicio (+6s)',
                    risk: 'high',
                    resolve: (danger) => {
                        const chance = Math.max(0.48, 0.76 - danger * 0.05);
                        if (Math.random() < chance) {
                            return {
                                success: true,
                                outcomeText: '¡Compilación perfecta! -8s de viaje y +55% monedas.',
                                mods: { timePenaltySec: -8, coinsMult: 1.55 }
                            };
                        }
                        return {
                            success: false,
                            outcomeText: 'Pantalla azul retro... el agente esperó el reinicio (+6s) pero halló +15 Ectoplasma.',
                            mods: { timePenaltySec: 6, bonusEctoplasm: 15 }
                        };
                    }
                },
                {
                    label: 'Copiar respaldo de memoria con seguridad',
                    hint: 'Seguro: +25% Ectoplasma y +15% prob. Reliquia',
                    risk: 'safe',
                    resolve: () => ({
                        success: true,
                        outcomeText: 'Respaldo completado en disquete: +25% Ectoplasma y +15% prob. de reliquia.',
                        mods: { ectoMult: 1.25, relicAdd: 0.15 }
                    })
                }
            ]
        }
    ];

    // =========================================================================
    // 5. HELPERS DE ESTADO SEGUROS
    // =========================================================================
    function getStateSafe() {
        if (window.HotelState && typeof window.HotelState.getState === 'function') {
            return window.HotelState.getState();
        }
        return null;
    }

    function ensureExpeditionState() {
        const s = getStateSafe();
        if (!s) return null;
        if (!s.expeditions) {
            s.expeditions = {
                unlockedFloors: [7],
                clearedFloors: [],
                active: null,
                relicsOwned: [],
                equippedRelics: [null, null, null],
                maxSlots: 3
            };
        }
        const ex = s.expeditions;
        if (!Array.isArray(ex.unlockedFloors) || ex.unlockedFloors.length === 0) ex.unlockedFloors = [7];
        if (!ex.unlockedFloors.includes(7)) ex.unlockedFloors.unshift(7);
        if (!Array.isArray(ex.clearedFloors)) ex.clearedFloors = [];
        if (!Array.isArray(ex.relicsOwned)) ex.relicsOwned = [];
        if (!ex.maxSlots || ex.maxSlots < 3) ex.maxSlots = 3;
        if (ex.maxSlots > 5) ex.maxSlots = 5;
        if (!Array.isArray(ex.equippedRelics)) ex.equippedRelics = [];
        while (ex.equippedRelics.length < ex.maxSlots) ex.equippedRelics.push(null);
        if (ex.equippedRelics.length > ex.maxSlots) ex.equippedRelics.length = ex.maxSlots;
        return s;
    }

    function emitEvent(name, detail) {
        if (window.HotelState && typeof window.HotelState.emit === 'function') {
            window.HotelState.emit(name, detail);
            return;
        }
        try {
            window.dispatchEvent(new CustomEvent(name, { detail }));
        } catch (_) {
            // Entorno sin DOM
        }
    }

    function addResourceSafe(type, amount, meta) {
        if (!amount) return;
        if (window.HotelState && typeof window.HotelState.addResource === 'function') {
            window.HotelState.addResource(type, amount, meta || { source: 'expedition' });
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

    function spendResourceSafe(type, amount) {
        if (!amount || amount <= 0) return true;
        if (window.HotelState && typeof window.HotelState.spendResource === 'function') {
            return window.HotelState.spendResource(type, amount);
        }
        const s = getStateSafe();
        if (!s) return false;
        if ((s[type] || 0) < amount) return false;
        s[type] -= amount;
        return true;
    }

    function saveSafe() {
        if (window.HotelState && typeof window.HotelState.save === 'function') {
            window.HotelState.save();
        }
    }

    function playSfxSafe(name) {
        if (window.AudioSys && typeof window.AudioSys.playSfx === 'function') {
            window.AudioSys.playSfx(name);
        }
    }

    // =========================================================================
    // 6. CÁLCULO DE BONOS DE RELIQUIAS EQUIPADAS
    // =========================================================================
    function getRelicBonuses() {
        const result = {
            coinsMult: 1,
            clickMult: 1,
            repMult: 1,
            ectoplasmMult: 1,
            luckAdd: 0,
            crisisSlow: 0,
            expeditionSpeed: 1
        };
        const s = ensureExpeditionState();
        if (!s) return result;

        const equipped = s.expeditions.equippedRelics || [];
        for (const relicId of equipped) {
            if (!relicId) continue;
            const def = RELICS_DEF.find(r => r.id === relicId);
            if (!def || !def.bonuses) continue;
            const b = def.bonuses;
            if (b.coinsMult) result.coinsMult += b.coinsMult;
            if (b.clickMult) result.clickMult += b.clickMult;
            if (b.repMult) result.repMult += b.repMult;
            if (b.ectoplasmMult) result.ectoplasmMult += b.ectoplasmMult;
            if (b.luckAdd) result.luckAdd += b.luckAdd;
            if (b.crisisSlow) result.crisisSlow += b.crisisSlow;
            if (b.expeditionSpeed) result.expeditionSpeed += b.expeditionSpeed;
        }

        // Tope de seguridad para crisisSlow (máx 65% más lenta)
        result.crisisSlow = Math.min(0.65, result.crisisSlow);
        return result;
    }

    // =========================================================================
    // 7. CONSULTAS DE PISOS, AGENTES Y RELIQUIAS
    // =========================================================================
    function isFloorUnlocked(s, floorDef) {
        if (!s) return floorDef.id === 7;
        const chapter = (s.story && s.story.chapter) || 1;
        const unlockedList = (s.expeditions && s.expeditions.unlockedFloors) || [7];
        return unlockedList.includes(floorDef.id) || chapter >= floorDef.chapterReq;
    }

    function getFloors() {
        const s = ensureExpeditionState();
        const cleared = (s && s.expeditions && s.expeditions.clearedFloors) || [];
        return FLOORS_DEF.map(f => {
            const unlocked = isFloorUnlocked(s, f);
            const check = canStartExpedition(f.id);
            return {
                ...f,
                unlocked,
                cleared: cleared.includes(f.id),
                canStart: check.ok,
                blockReason: check.ok ? null : check.reason
            };
        });
    }

    function getAgents() {
        return AGENTS_DEF.map(a => ({ ...a }));
    }

    function canStartExpedition(floorId) {
        const s = ensureExpeditionState();
        if (!s) return { ok: false, reason: 'Estado no inicializado' };
        const floor = FLOORS_DEF.find(f => f.id === Number(floorId));
        if (!floor) return { ok: false, reason: 'Piso inválido' };
        if (s.expeditions.active) return { ok: false, reason: 'Ya hay una expedición en curso' };
        if (!isFloorUnlocked(s, floor)) {
            return { ok: false, reason: `Requiere Capítulo ${floor.chapterReq}` };
        }
        const keys = s.masterKeys || 0;
        if (floor.keyCost > 0 && keys < floor.keyCost) {
            return { ok: false, reason: `Requiere ${floor.keyCost} Llave(s) Maestra(s)` };
        }
        return { ok: true, reason: null };
    }

    // =========================================================================
    // 8. INICIO, CANCELACIÓN, TICK Y RESOLUCIÓN DE EXPEDICIONES
    // =========================================================================
    function startExpedition(floorId, agentId) {
        const s = ensureExpeditionState();
        const check = canStartExpedition(floorId);
        if (!check.ok) return { ok: false, reason: check.reason };

        const floor = FLOORS_DEF.find(f => f.id === Number(floorId));
        const agent = AGENTS_DEF.find(a => a.id === agentId) || AGENTS_DEF[0];

        if (floor.keyCost > 0) {
            const paid = spendResourceSafe('masterKeys', floor.keyCost);
            if (!paid) return { ok: false, reason: 'Llaves insuficientes' };
        }

        const relicBonuses = getRelicBonuses();
        const totalSpeed = (agent.bonuses.speedMult || 1) * (relicBonuses.expeditionSpeed || 1);
        const durationSec = Math.max(10, Math.round(floor.durationSec / totalSpeed));
        const effectiveDanger = Math.max(1, floor.danger - (agent.bonuses.dangerReduce || 0));

        s.expeditions.active = {
            floorId: floor.id,
            floorName: floor.name,
            floorShortName: floor.shortName,
            agentId: agent.id,
            agentName: agent.name,
            duration: durationSec,
            elapsed: 0,
            effectiveDanger,
            eventTriggered: false,
            pendingEvent: null,
            lastEventOutcome: null,
            eventMods: {
                coinsMult: 1,
                ectoMult: 1,
                relicAdd: 0,
                bonusRep: 0,
                bonusEctoplasm: 0,
                bonusKeys: 0
            },
            startedAt: Date.now()
        };

        playSfxSafe('elevator_ding');
        emitEvent('h67:state-changed', { reason: 'expedition_started', floorId: floor.id, agentId: agent.id, state: s });
        saveSafe();
        return { ok: true, active: getActiveExpedition() };
    }

    function cancelExpedition() {
        const s = ensureExpeditionState();
        if (!s || !s.expeditions.active) return { ok: false };
        s.expeditions.active = null;
        emitEvent('h67:state-changed', { reason: 'expedition_cancelled', state: s });
        saveSafe();
        return { ok: true };
    }

    function getActiveExpedition() {
        const s = ensureExpeditionState();
        if (!s || !s.expeditions.active) return null;
        const act = s.expeditions.active;
        const progress = act.duration > 0 ? Math.min(1, act.elapsed / act.duration) : 1;
        const remainingSec = Math.max(0, Math.ceil(act.duration - act.elapsed));
        return {
            ...act,
            progress,
            remainingSec,
            hasPendingEvent: !!act.pendingEvent
        };
    }

    function getActiveEvent() {
        const s = ensureExpeditionState();
        if (!s || !s.expeditions.active || !s.expeditions.active.pendingEvent) return null;
        return s.expeditions.active.pendingEvent;
    }

    function spawnRouteEvent(active) {
        const ev = ROUTE_EVENTS_DEF[Math.floor(Math.random() * ROUTE_EVENTS_DEF.length)];
        active.eventTriggered = true;
        active.pendingEvent = {
            id: ev.id,
            title: ev.title,
            iconName: ev.iconName,
            desc: ev.desc,
            choices: ev.choices.map((c, idx) => ({
                index: idx,
                label: c.label,
                hint: c.hint,
                risk: c.risk
            }))
        };
        emitEvent('h67:state-changed', { reason: 'expedition_event', eventId: ev.id, state: getStateSafe() });
    }

    function resolveEventChoice(choiceIdx) {
        const s = ensureExpeditionState();
        if (!s || !s.expeditions.active || !s.expeditions.active.pendingEvent) {
            return { ok: false, reason: 'no_active_event' };
        }
        const active = s.expeditions.active;
        const evDef = ROUTE_EVENTS_DEF.find(e => e.id === active.pendingEvent.id);
        if (!evDef || !evDef.choices[choiceIdx]) {
            return { ok: false, reason: 'invalid_choice' };
        }

        const outcome = evDef.choices[choiceIdx].resolve(active.effectiveDanger || 1);
        const mods = outcome.mods || {};
        if (!active.eventMods) {
            active.eventMods = { coinsMult: 1, ectoMult: 1, relicAdd: 0, bonusRep: 0, bonusEctoplasm: 0, bonusKeys: 0 };
        }

        if (mods.coinsMult) active.eventMods.coinsMult *= mods.coinsMult;
        if (mods.ectoMult) active.eventMods.ectoMult *= mods.ectoMult;
        if (mods.relicAdd) active.eventMods.relicAdd += mods.relicAdd;
        if (mods.bonusRep) active.eventMods.bonusRep += mods.bonusRep;
        if (mods.bonusEctoplasm) active.eventMods.bonusEctoplasm += mods.bonusEctoplasm;
        if (mods.bonusKeys) active.eventMods.bonusKeys += mods.bonusKeys;
        if (mods.timePenaltySec) {
            active.duration = Math.max(active.elapsed + 2, active.duration + mods.timePenaltySec);
        }

        active.lastEventOutcome = {
            success: !!outcome.success,
            text: outcome.outcomeText
        };
        active.pendingEvent = null;

        emitEvent('h67:state-changed', { reason: 'expedition_event_resolved', outcome: active.lastEventOutcome, state: s });
        saveSafe();
        return {
            ok: true,
            success: !!outcome.success,
            outcomeText: outcome.outcomeText,
            effects: mods
        };
    }

    function completeExpedition(s) {
        const active = s.expeditions.active;
        if (!active) return null;

        const floor = FLOORS_DEF.find(f => f.id === active.floorId) || FLOORS_DEF[0];
        const agent = AGENTS_DEF.find(a => a.id === active.agentId) || AGENTS_DEF[0];
        const mods = active.eventMods || { coinsMult: 1, ectoMult: 1, relicAdd: 0, bonusRep: 0, bonusEctoplasm: 0, bonusKeys: 0 };
        const relicBonuses = getRelicBonuses();

        // Escala de monedas usando base del piso + GPS actual del hotel
        const gps = (window.HotelState && typeof window.HotelState.getTotalGPS === 'function')
            ? window.HotelState.getTotalGPS()
            : 0;
        const rawCoins = (floor.rewards.coinsBase + gps * (floor.rewards.gpsSecBonus || 25))
            * (agent.bonuses.coinsMult || 1)
            * (mods.coinsMult || 1)
            * (relicBonuses.coinsMult || 1);
        const coinsGained = Math.max(50, Math.round(rawCoins));

        const repGained = Math.round(
            (floor.rewards.reputation * (agent.bonuses.repMult || 1) + (mods.bonusRep || 0))
            * (relicBonuses.repMult || 1)
        );

        const ectoGained = Math.round(
            (floor.rewards.ectoplasm * (agent.bonuses.ectoplasmMult || 1) * (mods.ectoMult || 1) + (mods.bonusEctoplasm || 0))
            * (relicBonuses.ectoplasmMult || 1)
        );

        let keysGained = mods.bonusKeys || 0;
        const keyChance = Math.min(0.95, (floor.rewards.masterKeysChance || 0.35) + (agent.bonuses.keyChanceAdd || 0));
        if (Math.random() < keyChance) keysGained += 1;

        addResourceSafe('coins', coinsGained, { source: 'expedition_complete', floorId: floor.id });
        addResourceSafe('reputation', repGained, { source: 'expedition_complete', floorId: floor.id });
        addResourceSafe('ectoplasm', ectoGained, { source: 'expedition_complete', floorId: floor.id });
        if (keysGained > 0) {
            addResourceSafe('masterKeys', keysGained, { source: 'expedition_complete', floorId: floor.id });
        }

        // Registro de piso completado y estadísticas
        if (!s.expeditions.clearedFloors.includes(floor.id)) {
            s.expeditions.clearedFloors.push(floor.id);
        }
        if (s.stats) {
            s.stats.expeditionsCompleted = (s.stats.expeditionsCompleted || 0) + 1;
        }

        // Desbloquear Lore asociado al piso si existe
        if (floor.loreReward && window.HotelStory && typeof window.HotelStory.unlockLore === 'function') {
            window.HotelStory.unlockLore(floor.loreReward);
        }

        // Tirada de reliquia (primera expedición del jugador siempre garantiza una reliquia!)
        const isFirstEver = s.expeditions.relicsOwned.length === 0;
        const luckAdd = relicBonuses.luckAdd || 0;
        const totalRelicChance = isFirstEver
            ? 1.0
            : Math.min(0.95, floor.relicChance + (agent.bonuses.relicChanceAdd || 0) + (mods.relicAdd || 0) + luckAdd * 0.5);

        let foundRelic = null;
        let isDuplicate = false;
        if (Math.random() < totalRelicChance && Array.isArray(floor.relicPool) && floor.relicPool.length > 0) {
            // Priorizar reliquias no poseídas del pool para reducir frustración
            const unowned = floor.relicPool.filter(rid => !s.expeditions.relicsOwned.includes(rid));
            const chosenPool = unowned.length > 0 ? unowned : floor.relicPool;
            const chosenId = chosenPool[Math.floor(Math.random() * chosenPool.length)];
            const relicDef = RELICS_DEF.find(r => r.id === chosenId);

            if (relicDef) {
                foundRelic = relicDef;
                if (!s.expeditions.relicsOwned.includes(relicDef.id)) {
                    s.expeditions.relicsOwned.push(relicDef.id);
                    if (s.stats) s.stats.relicsFound = (s.stats.relicsFound || 0) + 1;
                    // Auto-equipar si hay una ranura libre para gratificación instantánea
                    const emptySlot = s.expeditions.equippedRelics.findIndex(slot => !slot);
                    if (emptySlot >= 0) {
                        s.expeditions.equippedRelics[emptySlot] = relicDef.id;
                    }
                } else {
                    isDuplicate = true;
                    // Compensación generosa por duplicado
                    const dupEcto = 15 * floor.danger;
                    addResourceSafe('ectoplasm', dupEcto, { source: 'relic_duplicate' });
                }

                playSfxSafe('relic_found');
                emitEvent('h67:relic-found', {
                    relic: relicDef,
                    floorId: floor.id,
                    isDuplicate
                });
            }
        } else {
            playSfxSafe('elevator_ding');
        }

        s.expeditions.active = null;
        emitEvent('h67:state-changed', {
            reason: 'expedition_completed',
            floorId: floor.id,
            rewards: { coins: coinsGained, reputation: repGained, ectoplasm: ectoGained, masterKeys: keysGained, relic: foundRelic, isDuplicate },
            state: s
        });
        saveSafe();

        return {
            floorId: floor.id,
            coins: coinsGained,
            reputation: repGained,
            ectoplasm: ectoGained,
            masterKeys: keysGained,
            relic: foundRelic,
            isDuplicate
        };
    }

    function tick(dt) {
        const s = ensureExpeditionState();
        if (!s || !s.expeditions.active) return null;
        const active = s.expeditions.active;
        const delta = Math.max(0, Number(dt) || 0);
        if (delta <= 0) return null;

        // Si hay un micro-evento esperando decisión, pausamos el contador para que el jugador elija
        if (active.pendingEvent) {
            return null;
        }

        active.elapsed += delta;

        // Disparar micro-evento interactivo al ~50% del trayecto
        if (!active.eventTriggered && active.elapsed >= active.duration * 0.48) {
            active.elapsed = Math.min(active.elapsed, active.duration * 0.50);
            spawnRouteEvent(active);
            return null;
        }

        if (active.elapsed >= active.duration) {
            return completeExpedition(s);
        }

        return null;
    }

    // =========================================================================
    // 9. MUSEO DE RELIQUIAS Y RANURAS EQUIPABLES (3..5)
    // =========================================================================
    function getRelics() {
        const s = ensureExpeditionState();
        const ownedSet = new Set((s && s.expeditions && s.expeditions.relicsOwned) || []);
        const equippedArr = (s && s.expeditions && s.expeditions.equippedRelics) || [];
        return RELICS_DEF.map(r => {
            const slotIndex = equippedArr.indexOf(r.id);
            return {
                ...r,
                owned: ownedSet.has(r.id),
                equipped: slotIndex >= 0,
                equippedSlot: slotIndex >= 0 ? slotIndex : null
            };
        });
    }

    function getEquippedRelics() {
        const s = ensureExpeditionState();
        if (!s) return [null, null, null];
        return s.expeditions.equippedRelics.map((rid, idx) => {
            if (!rid) return { slot: idx, relic: null };
            const def = RELICS_DEF.find(r => r.id === rid) || null;
            return { slot: idx, relic: def };
        });
    }

    function equipRelic(relicId, slotIdx) {
        const s = ensureExpeditionState();
        if (!s) return { ok: false, reason: 'no_state' };
        if (!s.expeditions.relicsOwned.includes(relicId)) {
            return { ok: false, reason: 'not_owned' };
        }
        const slots = s.expeditions.equippedRelics;
        let targetSlot = typeof slotIdx === 'number' ? slotIdx : slots.findIndex(x => !x);
        if (targetSlot < 0) targetSlot = 0;
        if (targetSlot >= s.expeditions.maxSlots) {
            return { ok: false, reason: 'invalid_slot' };
        }

        // Evitar que la misma reliquia esté en dos ranuras simultáneamente
        const existingIdx = slots.indexOf(relicId);
        if (existingIdx >= 0 && existingIdx !== targetSlot) {
            slots[existingIdx] = null;
        }
        slots[targetSlot] = relicId;

        emitEvent('h67:state-changed', { reason: 'relic_equipped', relicId, slotIdx: targetSlot, state: s });
        saveSafe();
        return { ok: true, slotIdx: targetSlot, bonuses: getRelicBonuses() };
    }

    function unequipRelic(slotIdx) {
        const s = ensureExpeditionState();
        if (!s) return { ok: false, reason: 'no_state' };
        if (typeof slotIdx !== 'number' || slotIdx < 0 || slotIdx >= s.expeditions.maxSlots) {
            return { ok: false, reason: 'invalid_slot' };
        }
        s.expeditions.equippedRelics[slotIdx] = null;
        emitEvent('h67:state-changed', { reason: 'relic_unequipped', slotIdx, state: s });
        saveSafe();
        return { ok: true, slotIdx, bonuses: getRelicBonuses() };
    }

    function init() {
        ensureExpeditionState();
    }

    return {
        FLOORS_DEF,
        AGENTS_DEF,
        RELICS_DEF,
        init,
        getFloors,
        getAgents,
        canStartExpedition,
        startExpedition,
        cancelExpedition,
        tick,
        getActiveExpedition,
        getActiveEvent,
        resolveEventChoice,
        getRelics,
        getEquippedRelics,
        equipRelic,
        unequipRelic,
        getRelicBonuses
    };
})();
