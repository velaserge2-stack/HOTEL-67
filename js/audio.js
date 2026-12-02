// Hotel 67: Caos y Corazón — Motor de Audio Pro (Web Audio API + Assets WAV CC0 + Música Adaptativa 4 Capas)
(function () {
    'use strict';

    const SFX_FILES = {
        bell_hit: 'assets/audio/sfx_bell_hit.wav',
        coin_pickup: 'assets/audio/sfx_coin_pickup.wav',
        crit_hit: 'assets/audio/sfx_crit_hit.wav',
        buy_item: 'assets/audio/sfx_buy_item.wav',
        ui_hover: 'assets/audio/sfx_ui_hover.wav',
        ui_open: 'assets/audio/sfx_ui_open.wav',
        ui_close: 'assets/audio/sfx_ui_close.wav',
        error_buzz: 'assets/audio/sfx_error_buzz.wav',
        frenzy_start: 'assets/audio/sfx_frenzy_start.wav',
        milestone_fanfare: 'assets/audio/sfx_milestone_fanfare.wav',
        orb_collect: 'assets/audio/sfx_orb_collect.wav',
        checkin_ok: 'assets/audio/sfx_checkin_ok.wav',
        checkin_miss: 'assets/audio/sfx_checkin_miss.wav',
        crisis_alarm: 'assets/audio/sfx_crisis_alarm.wav',
        crisis_clear: 'assets/audio/sfx_crisis_clear.wav',
        elevator_ding: 'assets/audio/sfx_elevator_ding.wav',
        relic_found: 'assets/audio/sfx_relic_found.wav',
        chapter_sting: 'assets/audio/sfx_chapter_sting.wav',
        hyperspace_warp: 'assets/audio/sfx_hyperspace_warp.wav',
        slot_spin: 'assets/audio/sfx_slot_spin.wav',
        win_jingle: 'assets/audio/sfx_win_jingle.wav'
    };

    const VALID_LAYERS = ['day', 'night', 'crisis', 'frenzy'];

    // Escala pentatónica mayor en semitonos para el combo de la campana (0..67)
    const BELL_PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

    // Progresiones musicales compartidas (16 pasos por compás, 64 pasos = 4 compases: Am -> F -> C -> G)
    const BASS_ROOTS = [
        110.00, // A2
        87.31,  // F2
        130.81, // C3
        98.00   // G2
    ];
    const CHORD_VOICINGS = [
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [196.00, 246.94, 293.66, 392.00]  // G6/9
    ];
    const DAY_ARP = [
        440.00, 523.25, 659.25, 523.25,
        349.23, 440.00, 523.25, 440.00,
        523.25, 659.25, 783.99, 659.25,
        392.00, 493.88, 587.33, 493.88
    ];
    const NIGHT_CELESTA = [
        659.25, 0, 783.99, 0, 523.25, 0, 659.25, 0,
        523.25, 0, 659.25, 0, 440.00, 0, 523.25, 0,
        783.99, 0, 987.77, 0, 659.25, 0, 783.99, 0,
        587.33, 0, 783.99, 0, 493.88, 0, 587.33, 0
    ];
    const CRISIS_MOTIF = [
        440.00, 0, 466.16, 440.00, 0, 392.00, 440.00, 0,
        349.23, 0, 392.00, 349.23, 0, 329.63, 349.23, 0
    ];
    const FRENZY_LEAD = [
        880.00, 1046.50, 1318.51, 1046.50, 1174.66, 1318.51, 1567.98, 1318.51,
        1046.50, 1318.51, 1567.98, 1318.51, 1760.00, 1567.98, 1318.51, 1174.66
    ];

    function clamp(v, min, max) {
        return Math.max(min, Math.min(max, v));
    }

    function semiToRatio(semitones) {
        return Math.pow(2, semitones / 12);
    }

    const AudioSys = {
        ctx: null,
        masterGain: null,
        musicGain: null,
        sfxGain: null,
        voiceGain: null,
        compressor: null,
        reverbNode: null,
        reverbSend: null,
        delayL: null,
        delayR: null,
        delaySend: null,

        // Capas musicales adaptativas
        layerGains: { day: null, night: null, crisis: null, frenzy: null },
        layerTargets: { day: 1, night: 0, crisis: 0, frenzy: 0 },
        currentLayer: 'day',
        baseLayer: 'day',

        // Estado y configuración sincronizada con HotelState.getState().audioSettings
        settings: {
            master: 0.85,
            music: 0.55,
            sfx: 0.80,
            voice: 0.75,
            muted: false,
            musicEnabled: true
        },

        // Aliases directos retrocompatibles
        get muted() { return this.settings.muted; },
        set muted(val) { this.setVolumes({ muted: !!val }); },
        get musicEnabled() { return this.settings.musicEnabled; },
        set musicEnabled(val) { this.setVolumes({ musicEnabled: !!val }); },
        isFrenzy: false,

        // Buffers precargados
        buffers: {},
        preloadStarted: false,
        noiseBuffer: null,

        // Scheduler musical
        musicTimer: null,
        musicStep: 0,
        nextStepTime: 0,
        lastHoverTs: 0,
        lastVoiceTs: 0,
        initialized: false,

        _syncFromState() {
            try {
                if (typeof window !== 'undefined' && window.HotelState && typeof window.HotelState.getState === 'function') {
                    const st = window.HotelState.getState();
                    if (st && st.audioSettings) {
                        const a = st.audioSettings;
                        if (typeof a.master === 'number') this.settings.master = clamp(a.master, 0, 1);
                        if (typeof a.music === 'number') this.settings.music = clamp(a.music, 0, 1);
                        if (typeof a.sfx === 'number') this.settings.sfx = clamp(a.sfx, 0, 1);
                        if (typeof a.voice === 'number') this.settings.voice = clamp(a.voice, 0, 1);
                        if (typeof a.muted === 'boolean') this.settings.muted = a.muted;
                        if (typeof a.musicEnabled === 'boolean') this.settings.musicEnabled = a.musicEnabled;
                    }
                }
            } catch (_) {
                // HotelState podría no estar inicializado todavía
            }
        },

        _syncToState() {
            try {
                if (typeof window !== 'undefined' && window.HotelState && typeof window.HotelState.getState === 'function') {
                    const st = window.HotelState.getState();
                    if (st) {
                        if (!st.audioSettings) st.audioSettings = {};
                        st.audioSettings.master = this.settings.master;
                        st.audioSettings.music = this.settings.music;
                        st.audioSettings.sfx = this.settings.sfx;
                        st.audioSettings.voice = this.settings.voice;
                        st.audioSettings.muted = this.settings.muted;
                        st.audioSettings.musicEnabled = this.settings.musicEnabled;
                    }
                }
            } catch (_) {
                // Ignorar si HotelState aún no existe
            }
        },

        init() {
            if (!this.initialized) {
                this._syncFromState();
            }

            if (!this.ctx) {
                const AudioCtx = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
                if (!AudioCtx) return false;
                try {
                    this.ctx = new AudioCtx();
                    this._setupAudioGraph();
                    this.initialized = true;
                } catch (_) {
                    return false;
                }
            }

            this._applyBusGains(true);

            if (!this.preloadStarted) {
                this.preloadStarted = true;
                this._preloadAllSfx();
            }

            return true;
        },

        unlock() {
            const ok = this.init();
            if (!ok || !this.ctx) return false;
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
            if (this.settings.musicEnabled && !this.settings.muted) {
                this._startMusicScheduler();
            }
            return true;
        },

        _setupAudioGraph() {
            const ctx = this.ctx;

            // Compresor suave en salida maestra para evitar saturación en combos intensos
            this.compressor = ctx.createDynamicsCompressor();
            this.compressor.threshold.value = -10;
            this.compressor.knee.value = 18;
            this.compressor.ratio.value = 4;
            this.compressor.attack.value = 0.004;
            this.compressor.release.value = 0.14;
            this.compressor.connect(ctx.destination);

            // 4 buses de ganancia independientes
            this.masterGain = ctx.createGain();
            this.musicGain = ctx.createGain();
            this.sfxGain = ctx.createGain();
            this.voiceGain = ctx.createGain();

            this.masterGain.connect(this.compressor);
            this.musicGain.connect(this.masterGain);
            this.sfxGain.connect(this.masterGain);
            this.voiceGain.connect(this.masterGain);

            // Bus de Reverb (ConvolverNode) + Delay Estéreo PS1/Arcade
            this.reverbSend = ctx.createGain();
            this.reverbSend.gain.value = 0.22;
            this.reverbNode = ctx.createConvolver();
            this.reverbNode.buffer = this._createReverbImpulse(0.52, 2.8);
            const reverbFilter = ctx.createBiquadFilter();
            reverbFilter.type = 'lowpass';
            reverbFilter.frequency.value = 4200;
            this.reverbSend.connect(this.reverbNode);
            this.reverbNode.connect(reverbFilter);
            reverbFilter.connect(this.masterGain);

            // Ligero Delay Estéreo (ping-pong suave) para profundidad retro
            this.delaySend = ctx.createGain();
            this.delaySend.gain.value = 0.14;
            this.delayL = ctx.createDelay(0.5);
            this.delayR = ctx.createDelay(0.5);
            this.delayL.delayTime.value = 0.135;
            this.delayR.delayTime.value = 0.205;
            const fbL = ctx.createGain();
            const fbR = ctx.createGain();
            fbL.gain.value = 0.20;
            fbR.gain.value = 0.18;
            const delayLP = ctx.createBiquadFilter();
            delayLP.type = 'lowpass';
            delayLP.frequency.value = 2800;

            this.delaySend.connect(delayLP);
            delayLP.connect(this.delayL);
            delayLP.connect(this.delayR);
            this.delayL.connect(fbL);
            fbL.connect(this.delayR);
            this.delayR.connect(fbR);
            fbR.connect(this.delayL);

            if (typeof ctx.createStereoPanner === 'function') {
                const panL = ctx.createStereoPanner();
                const panR = ctx.createStereoPanner();
                panL.pan.value = -0.55;
                panR.pan.value = 0.55;
                this.delayL.connect(panL);
                this.delayR.connect(panR);
                panL.connect(this.masterGain);
                panR.connect(this.masterGain);
            } else {
                this.delayL.connect(this.masterGain);
                this.delayR.connect(this.masterGain);
            }

            // Envíos cálidos desde los buses hacia la cámara de reverberación
            const sfxWet = ctx.createGain();
            sfxWet.gain.value = 0.18;
            this.sfxGain.connect(sfxWet);
            sfxWet.connect(this.reverbSend);

            const musicWet = ctx.createGain();
            musicWet.gain.value = 0.26;
            this.musicGain.connect(musicWet);
            musicWet.connect(this.reverbSend);

            // Buses de las 4 capas musicales (Vertical Remixing)
            for (let i = 0; i < VALID_LAYERS.length; i++) {
                const layer = VALID_LAYERS[i];
                const g = ctx.createGain();
                g.gain.value = (layer === this.currentLayer) ? 1.0 : 0.0;
                g.connect(this.musicGain);
                this.layerGains[layer] = g;
                this.layerTargets[layer] = (layer === this.currentLayer) ? 1.0 : 0.0;
            }

            // Buffer de ruido blanco reutilizable para percusión/transientes
            this.noiseBuffer = this._createNoiseBuffer(0.6);
        },

        _createReverbImpulse(durationSec, decay) {
            const ctx = this.ctx;
            const len = Math.floor(ctx.sampleRate * durationSec);
            const buf = ctx.createBuffer(2, len, ctx.sampleRate);
            for (let ch = 0; ch < 2; ch++) {
                const data = buf.getChannelData(ch);
                for (let i = 0; i < len; i++) {
                    const t = i / len;
                    const env = Math.pow(1 - t, decay);
                    data[i] = (Math.random() * 2 - 1) * env * 0.65;
                }
            }
            return buf;
        },

        _createNoiseBuffer(durationSec) {
            const ctx = this.ctx;
            const len = Math.floor(ctx.sampleRate * durationSec);
            const buf = ctx.createBuffer(1, len, ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < len; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            return buf;
        },

        _applyBusGains(immediate) {
            if (!this.ctx || !this.masterGain) return;
            const now = this.ctx.currentTime;
            const masterVal = this.settings.muted ? 0.0 : this.settings.master;
            const musicVal = this.settings.musicEnabled ? this.settings.music : 0.0;
            const sfxVal = this.settings.sfx;
            const voiceVal = this.settings.voice;

            if (immediate) {
                this.masterGain.gain.setValueAtTime(masterVal, now);
                this.musicGain.gain.setValueAtTime(musicVal, now);
                this.sfxGain.gain.setValueAtTime(sfxVal, now);
                this.voiceGain.gain.setValueAtTime(voiceVal, now);
            } else {
                this.masterGain.gain.setTargetAtTime(masterVal, now, 0.025);
                this.musicGain.gain.setTargetAtTime(musicVal, now, 0.04);
                this.sfxGain.gain.setTargetAtTime(sfxVal, now, 0.025);
                this.voiceGain.gain.setTargetAtTime(voiceVal, now, 0.025);
            }
        },

        _preloadAllSfx() {
            if (typeof fetch !== 'function') return;
            const names = Object.keys(SFX_FILES);
            for (let i = 0; i < names.length; i++) {
                const name = names[i];
                const url = SFX_FILES[name];
                fetch(url)
                    .then((res) => {
                        if (!res.ok) throw new Error('HTTP ' + res.status);
                        return res.arrayBuffer();
                    })
                    .then((arr) => {
                        if (!this.ctx) return null;
                        return this.ctx.decodeAudioData(arr);
                    })
                    .then((audioBuf) => {
                        if (audioBuf) {
                            this.buffers[name] = audioBuf;
                        }
                    })
                    .catch(() => {
                        // Fallback procedural garantizado si falla fetch (ej. file://)
                    });
            }
        },

        setVolumes(cfg) {
            if (!cfg || typeof cfg !== 'object') return this.getVolumes();
            if (typeof cfg.master === 'number' && !Number.isNaN(cfg.master)) {
                this.settings.master = clamp(cfg.master, 0, 1);
            }
            if (typeof cfg.music === 'number' && !Number.isNaN(cfg.music)) {
                this.settings.music = clamp(cfg.music, 0, 1);
            }
            if (typeof cfg.sfx === 'number' && !Number.isNaN(cfg.sfx)) {
                this.settings.sfx = clamp(cfg.sfx, 0, 1);
            }
            if (typeof cfg.voice === 'number' && !Number.isNaN(cfg.voice)) {
                this.settings.voice = clamp(cfg.voice, 0, 1);
            }
            if (typeof cfg.muted === 'boolean') {
                this.settings.muted = cfg.muted;
            }
            if (typeof cfg.musicEnabled === 'boolean') {
                this.settings.musicEnabled = cfg.musicEnabled;
            }

            this._syncToState();
            this._applyBusGains(false);

            if (this.settings.muted || !this.settings.musicEnabled) {
                this._stopMusicScheduler();
            } else if (this.ctx && this.ctx.state === 'running') {
                this._startMusicScheduler();
            }

            return this.getVolumes();
        },

        getVolumes() {
            return {
                master: this.settings.master,
                music: this.settings.music,
                sfx: this.settings.sfx,
                voice: this.settings.voice,
                muted: this.settings.muted,
                musicEnabled: this.settings.musicEnabled
            };
        },

        _connectWithPan(node, destBus, pan) {
            const ctx = this.ctx;
            if (typeof pan === 'number' && Math.abs(pan) > 0.01 && typeof ctx.createStereoPanner === 'function') {
                const panner = ctx.createStereoPanner();
                panner.pan.value = clamp(pan, -1, 1);
                node.connect(panner);
                panner.connect(destBus);
                return panner;
            }
            node.connect(destBus);
            return node;
        },

        playSfx(name, opts) {
            if (this.settings.muted) return;
            const o = opts || {};

            if (name === 'ui_hover') {
                const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
                if (nowMs - this.lastHoverTs < 55) return;
                this.lastHoverTs = nowMs;
            }

            if (!this.init() || !this.ctx) return;
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }

            const vol = (typeof o.volume === 'number') ? clamp(o.volume, 0, 2.5) : 1.0;
            const basePitch = (typeof o.pitch === 'number' && o.pitch > 0) ? clamp(o.pitch, 0.25, 4.0) : 1.0;
            const pan = (typeof o.pan === 'number') ? clamp(o.pan, -1, 1) : 0;

            // Variación aleatoria de pitch ±6% (0.94..1.06) para evitar fatiga auditiva
            const jitter = o.noJitter ? 1.0 : (0.94 + Math.random() * 0.12);
            const finalRate = clamp(basePitch * jitter, 0.25, 4.0);

            const buf = this.buffers[name];
            if (buf) {
                try {
                    const src = this.ctx.createBufferSource();
                    const gain = this.ctx.createGain();
                    src.buffer = buf;
                    src.playbackRate.setValueAtTime(finalRate, this.ctx.currentTime);
                    gain.gain.setValueAtTime(vol * 0.85, this.ctx.currentTime);
                    src.connect(gain);
                    const out = this._connectWithPan(gain, this.sfxGain, pan);
                    if (o.wet && this.delaySend) {
                        const wetG = this.ctx.createGain();
                        wetG.gain.value = clamp(o.wet, 0, 1);
                        out.connect(wetG);
                        wetG.connect(this.delaySend);
                    }
                    src.start();
                    return;
                } catch (_) {
                    // Cae al fallback procedural
                }
            }

            this._playProceduralSfxFallback(name, vol, finalRate, pan);
        },

        playBell(combo) {
            if (this.settings.muted) return;
            if (!this.init() || !this.ctx) return;
            const c = Math.max(0, Math.floor(typeof combo === 'number' ? combo : 0));

            // Escala pentatónica ascendente de combo 0..67
            const scaleIdx = Math.min(BELL_PENTATONIC.length - 1, Math.floor(c / 6));
            const microStep = (c % 6) * 0.18;
            const semitones = BELL_PENTATONIC[scaleIdx] + microStep;
            const pitchRatio = clamp(semiToRatio(semitones * 0.5), 0.85, 2.15);

            // Golpe principal de campana metálica
            this.playSfx('bell_hit', {
                volume: 0.92,
                pitch: pitchRatio,
                pan: (Math.random() - 0.5) * 0.16,
                wet: c >= 15 ? 0.22 : 0.08
            });

            // Brillo extra en múltiplos de 10 (10, 20, 30, 40, 50, 60)
            if (c > 0 && c % 10 === 0 && c !== 67) {
                const now = this.ctx.currentTime;
                const fBase = 987.77 * pitchRatio;
                this._synthTone(fBase * 1.5, 'triangle', 0.28, 0.16, this.sfxGain, now + 0.03, 0.22);
                this._synthTone(fBase * 2.0, 'sine', 0.34, 0.14, this.sfxGain, now + 0.07, -0.22);
            }

            // Explosión armónica especial en combo 67
            if (c === 67 || (c > 67 && c % 67 === 0)) {
                const now = this.ctx.currentTime;
                const chord = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.0];
                for (let i = 0; i < chord.length; i++) {
                    this._synthTone(
                        chord[i],
                        i % 2 === 0 ? 'triangle' : 'sine',
                        0.55,
                        0.13,
                        this.sfxGain,
                        now + i * 0.035,
                        (i / (chord.length - 1)) * 1.2 - 0.6
                    );
                }
            }
        },

        playCoinCascade(count) {
            if (this.settings.muted) return;
            if (!this.init() || !this.ctx) return;
            const voices = clamp(Math.round(typeof count === 'number' ? count : 3), 1, 8);
            for (let i = 0; i < voices; i++) {
                const delayMs = i * 48;
                const pitch = 0.92 + i * 0.095;
                const pan = voices > 1 ? ((i / (voices - 1)) * 0.9 - 0.45) : 0;
                const vol = Math.max(0.45, 0.85 - i * 0.04);
                setTimeout(() => {
                    this.playSfx('coin_pickup', { volume: vol, pitch: pitch, pan: pan });
                }, delayMs);
            }
        },

        playVoice(charId, pitchMod) {
            if (this.settings.muted) return;
            if (!this.init() || !this.ctx) return;
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }

            // Anti-solapamiento extremo al tipear rápido
            const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
            if (nowMs - this.lastVoiceTs < 34) return;
            this.lastVoiceTs = nowMs;

            const ctx = this.ctx;
            const now = ctx.currentTime;
            const mod = (typeof pitchMod === 'number' && pitchMod > 0) ? clamp(pitchMod, 0.5, 2.0) : 1.0;
            const jitter = 0.93 + Math.random() * 0.14;
            const pm = mod * jitter;
            const id = String(charId || 'narrator').toLowerCase();

            try {
                if (id === 'skins') {
                    // Aguda traviesa rápida (triangle + pitch bend)
                    const osc = ctx.createOscillator();
                    const g = ctx.createGain();
                    osc.type = 'triangle';
                    const f0 = 640 * pm;
                    osc.frequency.setValueAtTime(f0, now);
                    osc.frequency.exponentialRampToValueAtTime(f0 * 1.32, now + 0.032);
                    osc.frequency.exponentialRampToValueAtTime(f0 * 0.92, now + 0.072);
                    g.gain.setValueAtTime(0.001, now);
                    g.gain.linearRampToValueAtTime(0.24, now + 0.008);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
                    osc.connect(g);
                    g.connect(this.voiceGain);
                    osc.start(now);
                    osc.stop(now + 0.08);
                } else if (id === 'bride') {
                    // Etérea reverberada (sine + vibrato + delay/reverb)
                    const osc = ctx.createOscillator();
                    const lfo = ctx.createOscillator();
                    const lfoG = ctx.createGain();
                    const g = ctx.createGain();
                    osc.type = 'sine';
                    const f0 = 495 * pm;
                    osc.frequency.setValueAtTime(f0, now);
                    osc.frequency.exponentialRampToValueAtTime(f0 * 1.06, now + 0.14);
                    lfo.frequency.value = 7.5;
                    lfoG.gain.value = 14;
                    lfo.connect(lfoG);
                    lfoG.connect(osc.frequency);
                    g.gain.setValueAtTime(0.001, now);
                    g.gain.linearRampToValueAtTime(0.20, now + 0.02);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                    osc.connect(g);
                    g.connect(this.voiceGain);
                    if (this.reverbSend) g.connect(this.reverbSend);
                    if (this.delaySend) g.connect(this.delaySend);
                    osc.start(now);
                    lfo.start(now);
                    osc.stop(now + 0.17);
                    lfo.stop(now + 0.17);
                } else if (id === 'zorgon') {
                    // Grave robótica modulada en anillo (sawtooth + ring mod + bandpass)
                    const osc = ctx.createOscillator();
                    const ringOsc = ctx.createOscillator();
                    const ringGain = ctx.createGain();
                    const bp = ctx.createBiquadFilter();
                    const g = ctx.createGain();

                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(152 * pm, now);
                    osc.frequency.linearRampToValueAtTime(132 * pm, now + 0.09);

                    ringOsc.type = 'sine';
                    ringOsc.frequency.setValueAtTime(58 * pm, now);
                    ringGain.gain.setValueAtTime(0.0, now);
                    ringOsc.connect(ringGain.gain);

                    bp.type = 'bandpass';
                    bp.frequency.setValueAtTime(680 * pm, now);
                    bp.Q.value = 2.6;

                    g.gain.setValueAtTime(0.001, now);
                    g.gain.linearRampToValueAtTime(0.32, now + 0.008);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.105);

                    osc.connect(ringGain);
                    ringGain.connect(bp);
                    bp.connect(g);
                    g.connect(this.voiceGain);
                    osc.start(now);
                    ringOsc.start(now);
                    osc.stop(now + 0.11);
                    ringOsc.stop(now + 0.11);
                } else if (id === 'grandpa') {
                    // Cálida retro (warm square + lowpass)
                    const osc = ctx.createOscillator();
                    const lp = ctx.createBiquadFilter();
                    const g = ctx.createGain();
                    osc.type = 'square';
                    const f0 = 215 * pm;
                    osc.frequency.setValueAtTime(f0, now);
                    osc.frequency.exponentialRampToValueAtTime(f0 * 0.88, now + 0.11);
                    lp.type = 'lowpass';
                    lp.frequency.setValueAtTime(920, now);
                    lp.Q.value = 1.2;
                    g.gain.setValueAtTime(0.001, now);
                    g.gain.linearRampToValueAtTime(0.20, now + 0.012);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                    osc.connect(lp);
                    lp.connect(g);
                    g.connect(this.voiceGain);
                    osc.start(now);
                    osc.stop(now + 0.125);
                } else if (id === 'cat') {
                    // Chiptune felino 32-bit (pulse/square + slide rápido)
                    const osc = ctx.createOscillator();
                    const g = ctx.createGain();
                    osc.type = 'square';
                    const f0 = 740 * pm;
                    osc.frequency.setValueAtTime(f0, now);
                    osc.frequency.exponentialRampToValueAtTime(f0 * 1.48, now + 0.04);
                    osc.frequency.exponentialRampToValueAtTime(f0 * 1.05, now + 0.115);
                    const lp = ctx.createBiquadFilter();
                    lp.type = 'lowpass';
                    lp.frequency.value = 2600;
                    g.gain.setValueAtTime(0.001, now);
                    g.gain.linearRampToValueAtTime(0.16, now + 0.008);
                    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                    osc.connect(lp);
                    lp.connect(g);
                    g.connect(this.voiceGain);
                    osc.start(now);
                    osc.stop(now + 0.125);
                } else {
                    // 'narrator': sutil tecla de máquina de escribir retro
                    if (this.noiseBuffer) {
                        const noise = ctx.createBufferSource();
                        noise.buffer = this.noiseBuffer;
                        const bp = ctx.createBiquadFilter();
                        bp.type = 'bandpass';
                        bp.frequency.value = 2100 * pm;
                        bp.Q.value = 2.4;
                        const ng = ctx.createGain();
                        ng.gain.setValueAtTime(0.16, now);
                        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
                        noise.connect(bp);
                        bp.connect(ng);
                        ng.connect(this.voiceGain);
                        noise.start(now);
                        noise.stop(now + 0.03);
                    }
                    const clickOsc = ctx.createOscillator();
                    const cg = ctx.createGain();
                    clickOsc.type = 'triangle';
                    clickOsc.frequency.setValueAtTime(860 * pm, now);
                    clickOsc.frequency.exponentialRampToValueAtTime(320 * pm, now + 0.024);
                    cg.gain.setValueAtTime(0.11, now);
                    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
                    clickOsc.connect(cg);
                    cg.connect(this.voiceGain);
                    clickOsc.start(now);
                    clickOsc.stop(now + 0.032);
                }
            } catch (_) {
                // Ignora errores de contexto suspendido
            }
        },

        // ============================================================
        // MÚSICA ADAPTATIVA PROCEDURAL MULTI-CAPA (VERTICAL REMIXING)
        // ============================================================
        setMusicLayer(layerName) {
            const target = VALID_LAYERS.indexOf(layerName) >= 0 ? layerName : 'day';
            this.currentLayer = target;
            if (target !== 'frenzy') {
                this.baseLayer = target;
            }
            this.isFrenzy = (target === 'frenzy');

            for (let i = 0; i < VALID_LAYERS.length; i++) {
                const l = VALID_LAYERS[i];
                this.layerTargets[l] = (l === target) ? 1.0 : 0.0;
            }

            if (this.ctx && this.layerGains.day) {
                const now = this.ctx.currentTime;
                // Crossfade suave ~0.6s (timeConstant 0.18 -> ~96% en 0.58s)
                for (let i = 0; i < VALID_LAYERS.length; i++) {
                    const l = VALID_LAYERS[i];
                    const gNode = this.layerGains[l];
                    if (gNode) {
                        gNode.gain.cancelScheduledValues(now);
                        gNode.gain.setTargetAtTime(this.layerTargets[l], now, 0.18);
                    }
                }
            }

            if (this.settings.musicEnabled && !this.settings.muted && this.ctx && this.ctx.state === 'running') {
                this._startMusicScheduler();
            }
            return this.currentLayer;
        },

        _startMusicScheduler() {
            if (this.musicTimer || this.settings.muted || !this.settings.musicEnabled) return;
            if (!this.ctx) return;
            this.nextStepTime = this.ctx.currentTime + 0.05;
            this.musicTimer = setInterval(() => this._scheduleMusicSteps(), 55);
        },

        _stopMusicScheduler() {
            if (this.musicTimer) {
                clearInterval(this.musicTimer);
                this.musicTimer = null;
            }
        },

        _scheduleMusicSteps() {
            if (!this.ctx || this.ctx.state !== 'running' || this.settings.muted || !this.settings.musicEnabled) {
                return;
            }
            const lookahead = 0.16;
            // Tempo adaptativo sutil según capa activa (frenzy más rápido, night más relajado)
            const bpm = this.currentLayer === 'frenzy' ? 136
                : this.currentLayer === 'crisis' ? 124
                    : this.currentLayer === 'night' ? 96
                        : 108;
            const stepDur = (60 / bpm) / 4; // semicorchea

            while (this.nextStepTime < this.ctx.currentTime + lookahead) {
                this._renderMusicStep(this.musicStep, this.nextStepTime, stepDur);
                this.nextStepTime += stepDur;
                this.musicStep = (this.musicStep + 1) % 64;
            }
        },

        _renderMusicStep(step, t, stepDur) {
            const bar = Math.floor(step / 16) % 4;
            const beatStep = step % 16;
            const bassRoot = BASS_ROOTS[bar];
            const chord = CHORD_VOICINGS[bar];

            // Solo sintetizamos las capas que tienen ganancia audible (> 0.01) para eficiencia CPU
            if (this._isLayerAudible('day')) {
                const bus = this.layerGains.day;
                // Bajo cálido synthwave en corcheas
                if (beatStep % 2 === 0) {
                    const f = (beatStep === 6 || beatStep === 14) ? bassRoot * 1.5 : bassRoot;
                    this._synthTone(f, 'triangle', stepDur * 1.8, 0.16, bus, t, 0);
                }
                // Pad cálido en el tiempo 1 de cada compás
                if (beatStep === 0) {
                    for (let i = 0; i < chord.length; i++) {
                        this._synthPad(chord[i], stepDur * 15.5, 0.042, bus, t, 1400);
                    }
                }
                // Arpegio acogedor estilo hotel retro
                if (beatStep % 2 === 0) {
                    const arpNote = DAY_ARP[(bar * 4 + Math.floor(beatStep / 4)) % DAY_ARP.length];
                    const octave = (beatStep % 4 === 2) ? 1.5 : 1.0;
                    this._synthTone(arpNote * octave, 'sine', stepDur * 1.4, 0.055, bus, t, (beatStep % 4 === 0 ? -0.25 : 0.25));
                }
                // Percusión suave (bombo + shaker)
                if (beatStep === 0 || beatStep === 8) this._synthKick(bus, t, 0.14);
                if (beatStep % 4 === 2) this._synthHat(bus, t, 0.032, 0.03);
            }

            if (this._isLayerAudible('night')) {
                const bus = this.layerGains.night;
                // Sub-bajo nocturno profundo
                if (beatStep === 0 || beatStep === 10) {
                    this._synthTone(bassRoot * 0.5, 'sine', stepDur * 5.5, 0.18, bus, t, 0);
                }
                // Pads chill etéreos con filtro paso-bajo
                if (beatStep === 0) {
                    for (let i = 0; i < chord.length; i++) {
                        this._synthPad(chord[i] * 0.998, stepDur * 15.8, 0.048, bus, t, 880);
                    }
                }
                // Celesta fantasmal / cajita de música
                const celNote = NIGHT_CELESTA[step % NIGHT_CELESTA.length];
                if (celNote > 0) {
                    this._synthTone(celNote, 'sine', stepDur * 3.2, 0.052, bus, t, Math.sin(step) * 0.4);
                    this._synthTone(celNote * 2, 'triangle', stepDur * 1.4, 0.016, bus, t, -Math.sin(step) * 0.4);
                }
                if (beatStep === 0) this._synthKick(bus, t, 0.09);
            }

            if (this._isLayerAudible('crisis')) {
                const bus = this.layerGains.crisis;
                // Bajo tenso en octavas (sawtooth filtrado)
                const oct = (beatStep % 2 === 1) ? 2.0 : 1.0;
                this._synthFilteredSaw(bassRoot * oct, stepDur * 0.85, 0.11, bus, t, 760);
                // Motivo tenso de alerta
                const motif = CRISIS_MOTIF[beatStep];
                if (motif > 0) {
                    this._synthFilteredSaw(motif, stepDur * 0.9, 0.07, bus, t, 1650);
                }
                // Batería electrónica urgente
                if (beatStep % 4 === 0) this._synthKick(bus, t, 0.22);
                if (beatStep === 4 || beatStep === 12) this._synthSnare(bus, t, 0.11);
                if (beatStep % 2 === 1) this._synthHat(bus, t, 0.05, 0.025);
            }

            if (this._isLayerAudible('frenzy')) {
                const bus = this.layerGains.frenzy;
                // Bajo arcade overdrive en semicorcheas
                const fBass = bassRoot * (beatStep % 2 === 1 ? 2.0 : 1.0) * 1.12246; // +2 semitonos de energía
                this._synthFilteredSaw(fBass, stepDur * 0.8, 0.13, bus, t, 1250);
                // Lead neón brillante + arpegio arcade rápido
                const lead = FRENZY_LEAD[beatStep] * 1.12246;
                this._synthTone(lead, 'triangle', stepDur * 0.9, 0.075, bus, t, (beatStep % 2 === 0 ? -0.3 : 0.3));
                if (beatStep % 4 === 0) {
                    // Acorde staccato eufórico
                    this._synthFilteredSaw(chord[0] * 1.12246, stepDur * 1.4, 0.055, bus, t, 2200);
                    this._synthFilteredSaw(chord[2] * 1.12246, stepDur * 1.4, 0.055, bus, t, 2200);
                }
                // Four-on-the-floor arcade
                if (beatStep % 4 === 0) this._synthKick(bus, t, 0.24);
                if (beatStep === 4 || beatStep === 12) this._synthSnare(bus, t, 0.13);
                this._synthHat(bus, t, beatStep % 2 === 0 ? 0.045 : 0.028, 0.024);
            }
        },

        _isLayerAudible(layer) {
            const g = this.layerGains[layer];
            if (!g) return false;
            return this.layerTargets[layer] > 0.01 || g.gain.value > 0.01;
        },

        _synthTone(freq, type, dur, vol, bus, startTime, pan) {
            const ctx = this.ctx;
            if (!ctx || !bus) return;
            const t = startTime || ctx.currentTime;
            try {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = type || 'sine';
                osc.frequency.setValueAtTime(freq, t);
                g.gain.setValueAtTime(0.0008, t);
                g.gain.linearRampToValueAtTime(vol, t + 0.008);
                g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(0.02, dur));
                osc.connect(g);
                this._connectWithPan(g, bus, pan || 0);
                osc.start(t);
                osc.stop(t + Math.max(0.025, dur + 0.01));
            } catch (_) {}
        },

        _synthPad(freq, dur, vol, bus, startTime, cutoff) {
            const ctx = this.ctx;
            if (!ctx || !bus) return;
            const t = startTime || ctx.currentTime;
            try {
                const osc = ctx.createOscillator();
                const lp = ctx.createBiquadFilter();
                const g = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, t);
                lp.type = 'lowpass';
                lp.frequency.setValueAtTime(cutoff || 1200, t);
                g.gain.setValueAtTime(0.0008, t);
                g.gain.linearRampToValueAtTime(vol, t + Math.min(0.25, dur * 0.25));
                g.gain.setTargetAtTime(0.0008, t + dur * 0.72, dur * 0.18);
                osc.connect(lp);
                lp.connect(g);
                g.connect(bus);
                osc.start(t);
                osc.stop(t + dur + 0.08);
            } catch (_) {}
        },

        _synthFilteredSaw(freq, dur, vol, bus, startTime, cutoff) {
            const ctx = this.ctx;
            if (!ctx || !bus) return;
            const t = startTime || ctx.currentTime;
            try {
                const osc = ctx.createOscillator();
                const lp = ctx.createBiquadFilter();
                const g = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, t);
                lp.type = 'lowpass';
                lp.frequency.setValueAtTime(cutoff || 1100, t);
                lp.frequency.exponentialRampToValueAtTime(Math.max(240, (cutoff || 1100) * 0.35), t + dur);
                lp.Q.value = 1.8;
                g.gain.setValueAtTime(0.0008, t);
                g.gain.linearRampToValueAtTime(vol, t + 0.006);
                g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
                osc.connect(lp);
                lp.connect(g);
                g.connect(bus);
                osc.start(t);
                osc.stop(t + dur + 0.02);
            } catch (_) {}
        },

        _synthKick(bus, t, vol) {
            const ctx = this.ctx;
            if (!ctx || !bus) return;
            try {
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(145, t);
                osc.frequency.exponentialRampToValueAtTime(42, t + 0.095);
                g.gain.setValueAtTime(vol, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
                osc.connect(g);
                g.connect(bus);
                osc.start(t);
                osc.stop(t + 0.14);
            } catch (_) {}
        },

        _synthSnare(bus, t, vol) {
            const ctx = this.ctx;
            if (!ctx || !bus || !this.noiseBuffer) return;
            try {
                const src = ctx.createBufferSource();
                src.buffer = this.noiseBuffer;
                const hp = ctx.createBiquadFilter();
                hp.type = 'highpass';
                hp.frequency.value = 1100;
                const g = ctx.createGain();
                g.gain.setValueAtTime(vol, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
                src.connect(hp);
                hp.connect(g);
                g.connect(bus);
                src.start(t);
                src.stop(t + 0.12);
            } catch (_) {}
        },

        _synthHat(bus, t, vol, dur) {
            const ctx = this.ctx;
            if (!ctx || !bus || !this.noiseBuffer) return;
            try {
                const src = ctx.createBufferSource();
                src.buffer = this.noiseBuffer;
                const hp = ctx.createBiquadFilter();
                hp.type = 'highpass';
                hp.frequency.value = 6500;
                const g = ctx.createGain();
                g.gain.setValueAtTime(vol, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + (dur || 0.03));
                src.connect(hp);
                hp.connect(g);
                g.connect(bus);
                src.start(t);
                src.stop(t + (dur || 0.03) + 0.01);
            } catch (_) {}
        },

        // ============================================================
        // FALLBACK PROCEDURAL RICO PARA TODOS LOS 21 SFX DEL CONTRATO
        // ============================================================
        _playProceduralSfxFallback(name, vol, pitch, pan) {
            const ctx = this.ctx;
            if (!ctx || !this.sfxGain) return;
            const now = ctx.currentTime;
            const v = vol * 0.24;
            const p = pitch || 1.0;

            switch (name) {
                case 'bell_hit':
                    this._synthTone(987.77 * p, 'sine', 0.48, v * 1.1, this.sfxGain, now, pan);
                    this._synthTone(1975.5 * p, 'triangle', 0.28, v * 0.55, this.sfxGain, now + 0.005, pan);
                    this._synthTone(2722.0 * p, 'sine', 0.18, v * 0.32, this.sfxGain, now + 0.01, pan);
                    break;
                case 'coin_pickup':
                    this._synthTone(987.77 * p, 'sine', 0.09, v, this.sfxGain, now, pan);
                    this._synthTone(1318.51 * p, 'sine', 0.18, v * 1.1, this.sfxGain, now + 0.055, pan);
                    break;
                case 'crit_hit':
                    this._synthKick(this.sfxGain, now, v * 1.4);
                    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
                        this._synthTone(f * p, 'square', 0.14, v * 0.65, this.sfxGain, now + i * 0.04, pan);
                    });
                    break;
                case 'buy_item':
                    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
                        this._synthTone(f * p, 'triangle', 0.18, v * 0.85, this.sfxGain, now + i * 0.04, pan);
                    });
                    break;
                case 'ui_hover':
                    this._synthTone(1520 * p, 'sine', 0.035, v * 0.45, this.sfxGain, now, pan);
                    break;
                case 'ui_open':
                    this._synthTone(587.33 * p, 'triangle', 0.06, v * 0.75, this.sfxGain, now, pan);
                    this._synthTone(880.0 * p, 'sine', 0.085, v * 0.8, this.sfxGain, now + 0.04, pan);
                    break;
                case 'ui_close':
                    this._synthTone(659.25 * p, 'triangle', 0.06, v * 0.7, this.sfxGain, now, pan);
                    this._synthTone(440.0 * p, 'sine', 0.09, v * 0.65, this.sfxGain, now + 0.045, pan);
                    break;
                case 'error_buzz':
                    this._synthFilteredSaw(165 * p, 0.10, v * 1.1, this.sfxGain, now, 620);
                    this._synthFilteredSaw(150 * p, 0.12, v * 1.1, this.sfxGain, now + 0.12, 580);
                    break;
                case 'frenzy_start':
                    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
                        this._synthTone(f * p, 'triangle', 0.25, v * 0.85, this.sfxGain, now + i * 0.05, pan);
                    });
                    break;
                case 'milestone_fanfare':
                    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
                        this._synthTone(f * p, 'triangle', 0.28, v * 0.9, this.sfxGain, now + i * 0.085, pan);
                    });
                    break;
                case 'orb_collect':
                    [1046.5, 1318.51, 1567.98, 2093.0].forEach((f, i) => {
                        this._synthTone(f * p, 'sine', 0.16, v * 0.75, this.sfxGain, now + i * 0.042, pan);
                    });
                    break;
                case 'checkin_ok':
                    this._synthTone(659.25 * p, 'sine', 0.18, v * 0.9, this.sfxGain, now, pan);
                    this._synthTone(880.0 * p, 'triangle', 0.26, v * 1.0, this.sfxGain, now + 0.09, pan);
                    break;
                case 'checkin_miss':
                    this._synthTone(392.0 * p, 'triangle', 0.15, v * 0.85, this.sfxGain, now, pan);
                    this._synthTone(311.13 * p, 'sawtooth', 0.20, v * 0.65, this.sfxGain, now + 0.13, pan);
                    break;
                case 'crisis_alarm':
                    this._synthFilteredSaw(660 * p, 0.18, v * 0.9, this.sfxGain, now, 1800);
                    this._synthFilteredSaw(920 * p, 0.18, v * 0.9, this.sfxGain, now + 0.19, 2100);
                    this._synthFilteredSaw(660 * p, 0.18, v * 0.85, this.sfxGain, now + 0.40, 1800);
                    break;
                case 'crisis_clear':
                    [392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
                        this._synthTone(f * p, 'triangle', 0.24, v * 0.85, this.sfxGain, now + i * 0.075, pan);
                    });
                    break;
                case 'elevator_ding':
                    this._synthTone(783.99 * p, 'sine', 0.36, v * 1.0, this.sfxGain, now, pan);
                    this._synthTone(659.25 * p, 'sine', 0.52, v * 1.05, this.sfxGain, now + 0.22, pan);
                    break;
                case 'relic_found':
                    [523.25, 587.33, 739.99, 987.77, 1318.51].forEach((f, i) => {
                        this._synthTone(f * p, 'sine', 0.34, v * 0.8, this.sfxGain, now + i * 0.07, pan);
                    });
                    break;
                case 'chapter_sting':
                    this._synthKick(this.sfxGain, now, v * 1.4);
                    [261.63, 392.0, 523.25, 783.99].forEach((f) => {
                        this._synthPad(f * p, 0.9, v * 0.55, this.sfxGain, now + 0.03, 1800);
                    });
                    break;
                case 'hyperspace_warp':
                    try {
                        const osc = ctx.createOscillator();
                        const g = ctx.createGain();
                        osc.type = 'sawtooth';
                        osc.frequency.setValueAtTime(90 * p, now);
                        osc.frequency.exponentialRampToValueAtTime(1900 * p, now + 1.05);
                        g.gain.setValueAtTime(0.001, now);
                        g.gain.linearRampToValueAtTime(v * 0.95, now + 0.55);
                        g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
                        osc.connect(g);
                        g.connect(this.sfxGain);
                        osc.start(now);
                        osc.stop(now + 1.25);
                    } catch (_) {}
                    break;
                case 'slot_spin':
                    this._synthTone((320 + Math.random() * 140) * p, 'triangle', 0.055, v * 0.8, this.sfxGain, now, pan);
                    break;
                case 'win_jingle':
                    [659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
                        this._synthTone(f * p, 'triangle', 0.24, v * 0.95, this.sfxGain, now + i * 0.09, pan);
                    });
                    break;
                default:
                    this._synthTone(660 * p, 'sine', 0.12, v * 0.75, this.sfxGain, now, pan);
                    break;
            }
        },

        // ============================================================
        // ALIASES RETROCOMPATIBLES (100% CONTRATO v1 -> v2)
        // ============================================================
        toggleMute() {
            this.setVolumes({ muted: !this.settings.muted });
            return this.settings.muted;
        },

        toggleMusic() {
            const next = !this.settings.musicEnabled;
            this.setVolumes({ musicEnabled: next });
            if (next && !this.settings.muted) {
                this.unlock();
            }
            return this.settings.musicEnabled;
        },

        setMusicEnabled(enabled) {
            const next = !!enabled;
            this.setVolumes({ musicEnabled: next });
            if (next && !this.settings.muted) {
                this.unlock();
            }
            return this.settings.musicEnabled;
        },

        setFrenzyMode(active) {
            const on = !!active;
            if (this.isFrenzy === on) return;
            this.isFrenzy = on;
            if (on) {
                this.setMusicLayer('frenzy');
            } else {
                this.setMusicLayer(this.baseLayer || 'day');
            }
        },

        playHover() { this.playSfx('ui_hover', { volume: 0.55 }); },
        playMenuClick() { this.playSfx('ui_open', { volume: 0.80 }); },
        playMenuClose() { this.playSfx('ui_close', { volume: 0.75 }); },
        playBuy() { this.playSfx('buy_item', { volume: 0.90 }); },
        playFanfare() { this.playSfx('milestone_fanfare', { volume: 0.95 }); },
        playOrb() { this.playSfx('orb_collect', { volume: 0.85 }); },
        playCrit() { this.playSfx('crit_hit', { volume: 0.95 }); },
        playCoin() { this.playSfx('coin_pickup', { volume: 0.85 }); },
        playSpin() { this.playSfx('slot_spin', { volume: 0.75 }); },
        playWin() { this.playSfx('win_jingle', { volume: 0.95 }); },
        playError() { this.playSfx('error_buzz', { volume: 0.85 }); }
    };

    if (typeof window !== 'undefined') {
        window.AudioSys = AudioSys;
    }
})();
