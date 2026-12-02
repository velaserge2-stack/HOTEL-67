/* ==========================================================================
   HOTEL 67: CAOS Y CORAZÓN — ICONOS VECTORIALES SVG (PS1 / NEÓN)
   window.HotelIcons — Cero emojis, 100% SVG nítido y estilizado
   ========================================================================== */
(function () {
    'use strict';

    const ICONS = {
        // --- RECURSOS Y ECONOMÍA ---
        coin: `
            <circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.9"/>
            <circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 2"/>
            <path d="M12 7v10M14.5 9.2c0-1-1.1-1.7-2.5-1.7s-2.5.7-2.5 1.7c0 1.2 1.2 1.6 2.5 1.9 1.3.3 2.5.7 2.5 1.9 0 1-1.1 1.7-2.5 1.7s-2.5-.7-2.5-1.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
        `,
        gps: `
            <path d="M4 17l5-5 4 3 7-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M15 7h5v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M4 20h16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.6"/>
        `,
        reputation: `
            <polygon points="12 2.5 14.9 8.4 21.4 9.3 16.7 13.9 17.8 20.4 12 17.3 6.2 20.4 7.3 13.9 2.6 9.3 9.1 8.4" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <circle cx="12" cy="12" r="2" fill="currentColor"/>
        `,
        ectoplasm: `
            <path d="M12 2.5L20 12l-8 9.5L4 12 12 2.5z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M12 6.5L16.5 12 12 17.5 7.5 12 12 6.5z" fill="currentColor" fill-opacity="0.45"/>
        `,
        masterKey: `
            <circle cx="8" cy="12" r="4.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.9"/>
            <circle cx="8" cy="12" r="1.5" fill="currentColor"/>
            <path d="M12.5 12H21M17.5 12v3.5M20.5 12v2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        `,
        token67: `
            <polygon points="12 2 20.5 7 20.5 17 12 22 3.5 17 3.5 7" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M7.5 10.5c0-1.3 1-2.2 2.2-2.2h1.3M7.5 10.5v3c0 1.2 1 2 2.2 2s2-.8 2-2-1-2-2.2-2h-2M13.5 8.5h4l-2.8 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        `,
        shard67: `
            <polygon points="13 2 20 9 16 22 8 22 4 11" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M13 2l-2 9 9-2M11 11l-3 11M11 11l5 11" fill="none" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.8"/>
        `,
        luck: `
            <path d="M12 12c-3-4-7-1.5-5 2 1.5 2.5 5 1 5-2zm0 0c3-4 7-1.5 5 2-1.5 2.5-5 1-5-2zm0 0c-3 4-7 1.5-5-2M12 12c-4-3-1.5-7 2-5 2.5 1.5 1 5-2 5zm0 0c-4 3-1.5 7 2 5 2.5-1.5 1-5-2-5z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
            <path d="M12 12c0 4.5-1.2 7.5-3 9.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        `,

        // --- RELOJ DÍA / NOCHE / HORA 67 ---
        morning: `
            <circle cx="12" cy="13" r="4.5" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.9"/>
            <path d="M12 4v2.5M5.5 7.5l1.8 1.8M18.5 7.5l-1.8 1.8M3 17h18M6 20h12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        `,
        afternoon: `
            <circle cx="12" cy="12" r="4.5" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.9"/>
            <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        `,
        night: `
            <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M17 5v3M15.5 6.5h3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
        `,
        cosmic67: `
            <circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.9"/>
            <ellipse cx="12" cy="12" rx="10.5" ry="3.8" transform="rotate(-24 12 12)" fill="none" stroke="currentColor" stroke-width="1.6"/>
            <circle cx="12" cy="12" r="2.6" fill="currentColor"/>
        `,

        // --- DOCK Y NAVEGACIÓN ---
        bell: `
            <path d="M12 4v2M5 17a7 7 0 0 1 14 0" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <rect x="3" y="17" width="18" height="3" rx="1.2" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.8"/>
            <path d="M9.5 4h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        `,
        rooms: `
            <rect x="4" y="3" width="16" height="18" rx="1.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.9"/>
            <path d="M8 7h2M14 7h2M8 11h2M14 11h2M10 21v-5h4v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        `,
        upgrades: `
            <path d="M12 3l8 8h-5v10H9V11H4l8-8z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M12 9v8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        `,
        expeditions: `
            <rect x="4" y="3" width="16" height="18" rx="2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.9"/>
            <path d="M12 3v18M8.5 9l-1.5-2-1.5 2M15.5 15l1.5 2 1.5-2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="12" cy="12" r="2.2" fill="currentColor"/>
        `,
        museum: `
            <path d="M3 9l9-5 9 5H3z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        `,
        prestige: `
            <polygon points="12 2 14.5 9.5 22 12 14.5 14.5 12 22 9.5 14.5 2 12 9.5 9.5" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="12" cy="12" r="2" fill="currentColor"/>
        `,
        lore: `
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 21V5.5zM20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 1V5.5z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M7 8h3M7 11.5h3M14 8h3M14 11.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        `,
        stats: `
            <rect x="4" y="13" width="3.5" height="7" rx="0.8" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.7"/>
            <rect x="10.25" y="8" width="3.5" height="12" rx="0.8" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.7"/>
            <rect x="16.5" y="4" width="3.5" height="16" rx="0.8" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.7"/>
        `,
        audio: `
            <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            <circle cx="9" cy="7" r="2.2" fill="currentColor"/>
            <circle cx="15" cy="12" r="2.2" fill="currentColor"/>
            <circle cx="11" cy="17" r="2.2" fill="currentColor"/>
        `,
        minigames: `
            <rect x="3" y="7" width="18" height="11" rx="4" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.9"/>
            <path d="M8 10.5v4M6 12.5h4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
            <circle cx="15.5" cy="11.5" r="1.2" fill="currentColor"/>
            <circle cx="17.8" cy="13.5" r="1.2" fill="currentColor"/>
        `,

        // --- MINIJUEGOS ---
        slots: `
            <rect x="3" y="5" width="18" height="14" rx="2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.9"/>
            <path d="M9 5v14M15 5v14M5.5 11.5h1M11.5 11.5h1M17.5 11.5h1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        `,
        pipes: `
            <path d="M4 8h6a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M4 5v6M20 13v6M12 6v2M9.5 6h5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        `,
        raccoon: `
            <polygon points="5 9 7 4 10 7 14 7 17 4 19 9 20 14 12 20 4 14" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M6.5 12h4.2l1.3 1.4 1.3-1.4h4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <circle cx="9" cy="12" r="1" fill="currentColor"/>
            <circle cx="15" cy="12" r="1" fill="currentColor"/>
        `,
        wheel: `
            <circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.9"/>
            <path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.8"/>
            <circle cx="12" cy="12" r="2.3" fill="currentColor"/>
        `,

        // --- CONTROLES / ESTADOS ---
        crisis: `
            <polygon points="12 3 21.5 19.5 2.5 19.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M12 9.5v4.5M12 17h.01" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
        `,
        quest: `
            <path d="M6 4h12v17l-6-4-6 4V4z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M12 7.5v4M12 13.5h.01" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        `,
        save: `
            <path d="M5 3h11l3 3v15H5V3z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <rect x="8" y="3" width="7" height="5" fill="none" stroke="currentColor" stroke-width="1.6"/>
            <rect x="8" y="13" width="8" height="8" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/>
        `,
        crt: `
            <rect x="3" y="4" width="18" height="13" rx="2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.9"/>
            <path d="M8 20h8M12 17v3M6 8h12M6 11h12M6 14h8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        `,
        mute: `
            <path d="M4 9h4l5-4v14l-5-4H4V9z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        `,
        unmute: `
            <path d="M4 9h4l5-4v14l-5-4H4V9z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M16 9.2a4 4 0 0 1 0 5.6M18.5 6.8a7.5 7.5 0 0 1 0 10.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        `,
        music: `
            <path d="M9 17.5V6l11-2v11.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="6.5" cy="17.5" r="2.5" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.8"/>
            <circle cx="17.5" cy="15.5" r="2.5" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.8"/>
        `,
        play: `
            <polygon points="7 4.5 19.5 12 7 19.5" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
        `,
        close: `
            <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
        `,
        lock: `
            <rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.9"/>
            <path d="M8 11V7.5a4 4 0 0 1 8 0V11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
            <circle cx="12" cy="16" r="1.4" fill="currentColor"/>
        `,
        check: `
            <path d="M4.5 12.5l5 5 10-11" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
        `,
        star: `
            <polygon points="12 3 14.8 8.8 21 9.7 16.5 14 17.6 20.2 12 17.2 6.4 20.2 7.5 14 3 9.7 9.2 8.8" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        `,
        bolt: `
            <polygon points="13 2 4.5 13.5 11.5 13.5 10.5 22 19.5 10.5 12.5 10.5" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        `,

        // --- PERSONAJES, HABITACIONES Y RELIQUIAS ---
        ghost: `
            <path d="M5 19v-7a7 7 0 0 1 14 0v7l-2.3-1.8L14.3 19 12 17.2 9.7 19l-2.4-1.8L5 19z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="9.5" cy="11.5" r="1.2" fill="currentColor"/>
            <circle cx="14.5" cy="11.5" r="1.2" fill="currentColor"/>
        `,
        alien: `
            <path d="M12 3C7.2 3 4.5 6.8 4.5 11.2c0 4.5 4.2 9.8 7.5 9.8s7.5-5.3 7.5-9.8C19.5 6.8 16.8 3 12 3z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8"/>
            <ellipse cx="9.2" cy="11.5" rx="1.8" ry="1.2" transform="rotate(22 9.2 11.5)" fill="currentColor"/>
            <ellipse cx="14.8" cy="11.5" rx="1.8" ry="1.2" transform="rotate(-22 14.8 11.5)" fill="currentColor"/>
        `,
        cat: `
            <path d="M5 10l2-5 3.5 3h3L17 5l2 5v5c0 3.2-3 5.5-7 5.5S5 18.2 5 15v-5z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="9.5" cy="13" r="1.1" fill="currentColor"/>
            <circle cx="14.5" cy="13" r="1.1" fill="currentColor"/>
            <path d="M11 15.5h2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        `,
        grandpa: `
            <circle cx="12" cy="11" r="6" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8"/>
            <path d="M7 10h10M9 10a2 2 0 1 0 0 2M15 10a2 2 0 1 0 0 2M8.5 15.5c1.5 1.8 5.5 1.8 7 0M6 6.5c2-2 10-2 12 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        `,
        relic: `
            <path d="M7 4h10l2 5-7 11L5 9l2-5z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M5 9h14M10 4l-1 5 3 11 3-11-1-5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-opacity="0.8"/>
        `,
        diamond: `
            <polygon points="6 4 18 4 21.5 9.5 12 20.5 2.5 9.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M2.5 9.5h19M9 4l-1.5 5.5L12 20.5l4.5-11L15 4" fill="none" stroke="currentColor" stroke-width="1.3"/>
        `,
        portal: `
            <ellipse cx="12" cy="12" rx="7.5" ry="9.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.9"/>
            <ellipse cx="12" cy="12" rx="4.2" ry="6" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.5 2"/>
            <circle cx="12" cy="12" r="1.6" fill="currentColor"/>
        `,
        skull: `
            <path d="M12 3.5c-4.4 0-7.5 3.1-7.5 7.2 0 2.5 1.2 4.4 3 5.5V19h9v-2.8c1.8-1.1 3-3 3-5.5 0-4.1-3.1-7.2-7.5-7.2z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="9.3" cy="11" r="1.4" fill="currentColor"/>
            <circle cx="14.7" cy="11" r="1.4" fill="currentColor"/>
            <path d="M10 19v-2M12 19v-2M14 19v-2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        `,
        crown: `
            <path d="M3.5 17.5L5.5 7l4.5 4.5L12 5l2 6.5L18.5 7l2 10.5H3.5z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M4 20h16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        `,
        cocktail: `
            <path d="M4.5 5h15L12 13.5 4.5 5z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
            <path d="M12 13.5V20M8.5 20h7M15.5 3.5l-2 4.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        `,
        spa: `
            <path d="M12 4c2.8 3.5 4 6.5 4 9a4 4 0 0 1-8 0c0-2.5 1.2-5.5 4-9z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M4 17.5c2-1 4-1 6 0s4 1 6 0 3.5-.8 4.5-.2M5 20.5c2-.8 4-.8 6 0s4 .8 6 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        `,
        spice: `
            <path d="M12 2.8c3.6 3.2 6.5 6.6 6.5 10.5a6.5 6.5 0 1 1-13 0c0-2.1.9-4.1 2.2-5.8 0 1.8.8 3 1.8 3.4-.3-2.9.8-5.7 2.5-8.1z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        `,
        arcade: `
            <rect x="5" y="3" width="14" height="18" rx="1.8" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.9"/>
            <rect x="7.5" y="5.5" width="9" height="6" rx="0.8" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.4"/>
            <path d="M9.5 15.5v-2M9.5 13.5h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <circle cx="14.5" cy="15" r="1.1" fill="currentColor"/>
        `,
        flask: `
            <path d="M9.5 3h5M10.5 3v5.5L5.5 18a2 2 0 0 0 1.8 3h9.4a2 2 0 0 0 1.8-3l-5-9.5V3" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M8 15h8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        `,
        telescope: `
            <path d="M4 11.5L17.5 6l2.5 5.2L6.5 16.5 4 11.5z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M11 14.5L8.5 21M12.5 14l3 7M11.8 14.2V20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        `,
        galaxy: `
            <circle cx="12" cy="12" r="2.2" fill="currentColor"/>
            <path d="M12 4.5c4.8 0 8 3.2 8 7.5 0 2.5-1.5 4.8-3.8 6M12 19.5c-4.8 0-8-3.2-8-7.5 0-2.5 1.5-4.8 3.8-6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
            <path d="M7.5 8.5c2-1.8 5.2-2.2 8-.5M16.5 15.5c-2 1.8-5.2 2.2-8 .5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.75"/>
        `
    };

    const ALIASES = {
        key: 'masterKey',
        keys: 'masterKey',
        master_key: 'masterKey',
        rep: 'reputation',
        ecto: 'ectoplasm',
        tokens: 'token67',
        shards: 'shard67',
        heart: 'crown',
        skins: 'raccoon',
        bride: 'ghost',
        zorgon: 'alien',
        narrator: 'lore',
        room: 'rooms',
        upgrade: 'upgrades',
        expedition: 'expeditions',
        minigame: 'minigames',
        raccoons: 'raccoon',
        pipe: 'pipes',
        slot: 'slots',
        trophy: 'crown',
        alert: 'crisis',
        warning: 'crisis'
    };

    const FALLBACK = `
        <polygon points="12 3 20 12 12 21 4 12" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="12" cy="12" r="2" fill="currentColor"/>
    `;

    function get(name, opts) {
        const o = opts || {};
        const size = typeof o.size === 'number' ? o.size : 18;
        const className = o.className ? ` ${String(o.className).trim()}` : '';
        const color = o.color || 'currentColor';
        const key = (name && (ICONS[name] ? name : ALIASES[name])) || null;
        const body = key ? ICONS[key] : FALLBACK;
        return `<svg class="h67-icon${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" style="color:${color}" aria-hidden="true" focusable="false">${body}</svg>`;
    }

    function has(name) {
        return !!(name && (ICONS[name] || ALIASES[name]));
    }

    function list() {
        return Object.keys(ICONS);
    }

    const HotelIcons = { get, has, list };

    if (typeof window !== 'undefined') {
        window.HotelIcons = HotelIcons;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = HotelIcons;
    }
})();
