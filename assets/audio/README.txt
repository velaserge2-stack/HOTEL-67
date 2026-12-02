HOTEL 67: CAOS Y CORAZÓN — AUDIO ASSETS (CC0 / PUBLIC DOMAIN)
=============================================================

Licencia
--------
Todos los archivos `.wav` incluidos en esta carpeta (`assets/audio/`) han sido
sintetizados originalmente para "Hotel 67: Caos y Corazón" mediante síntesis
FM/aditiva/percusiva y se publican bajo licencia CC0 1.0 Universal (Dominio Público).

Compatibilidad Drop-In con Packs CC0 (Kenney.nl / OpenGameArt.org)
------------------------------------------------------------------
Puedes reemplazar cualquiera de estos archivos `.wav` manteniendo el nombre exacto
para personalizar el sonido del juego sin modificar `js/audio.js`.

Packs CC0 recomendados compatibles (drop-in):
- Kenney.nl (https://kenney.nl/assets/category:Audio):
  * Interface Sounds        -> sfx_ui_hover.wav, sfx_ui_open.wav, sfx_ui_close.wav, sfx_error_buzz.wav
  * Digital Audio           -> sfx_coin_pickup.wav, sfx_orb_collect.wav, sfx_frenzy_start.wav, sfx_win_jingle.wav
  * Casino Audio            -> sfx_slot_spin.wav, sfx_buy_item.wav
  * Impact Sounds           -> sfx_crit_hit.wav, sfx_bell_hit.wav
  * Sci-Fi Sounds           -> sfx_crisis_alarm.wav, sfx_hyperspace_warp.wav
- OpenGameArt.org (https://opengameart.org - filtro licencia CC0):
  * Campanillas de recepción / ascensor -> sfx_bell_hit.wav, sfx_elevator_ding.wav
  * Fanfarrias JRPG / arcade            -> sfx_milestone_fanfare.wav, sfx_relic_found.wav, sfx_chapter_sting.wav, sfx_crisis_clear.wav

Inventario de SFX Requeridos (21 archivos, 44.1 kHz, 16-bit PCM)
----------------------------------------------------------------
1.  sfx_bell_hit.wav           - Campana metálica de recepción (con armónicos inarmónicos)
2.  sfx_coin_pickup.wav        - Recolección de moneda arcade
3.  sfx_crit_hit.wav           - Golpe crítico con impacto sub y brillo armónico
4.  sfx_buy_item.wav           - Compra de habitación / mejora (ka-ching)
5.  sfx_ui_hover.wav           - Cursor suave PS1
6.  sfx_ui_open.wav            - Apertura de cajón / menú PS1
7.  sfx_ui_close.wav           - Cierre de cajón / menú PS1
8.  sfx_error_buzz.wav         - Error / fondos insuficientes
9.  sfx_frenzy_start.wav       - Activación de Frenesí 67
10. sfx_milestone_fanfare.wav  - Hito de habitación (10/25/50/67/100) / logro
11. sfx_orb_collect.wav        - Orbe flotante / ectoplasma
12. sfx_checkin_ok.wav         - Check-in exitoso de huésped
13. sfx_checkin_miss.wav       - Huésped perdido / timeout
14. sfx_crisis_alarm.wav       - Alarma de crisis del hotel
15. sfx_crisis_clear.wav       - Crisis superada
16. sfx_elevator_ding.wav      - Campana de ascensor (expediciones)
17. sfx_relic_found.wav        - Reliquia descubierta
18. sfx_chapter_sting.wav      - Transición de capítulo de historia
19. sfx_hyperspace_warp.wav    - Salto hiperespacial / Prestigio
20. sfx_slot_spin.wav          - Giro de rodillo (tragamonedas / ruleta)
21. sfx_win_jingle.wav         - Victoria en minijuego / jackpot

Música Adaptativa Multi-Capa (Vertical Remixing)
------------------------------------------------
`js/audio.js` incluye un motor musical procedural Web Audio API de 4 capas
adaptativas (`day`, `night`, `crisis`, `frenzy`) con crossfade suave (~0.6s)
y CERO peticiones HTTP a archivos `bgm_*.wav` ausentes (evitando errores 404
en consola). Las voces de personajes (`skins`, `bride`, `zorgon`, `grandpa`,
`cat`, `narrator`) también son sintetizadas en tiempo real estilo retro RPG.
