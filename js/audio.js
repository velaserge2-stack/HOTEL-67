// Sintetizador procedural retro (Web Audio API) - SFX + Música Synthwave/Chiptune
window.AudioSys = {
    ctx: null,
    muted: false,
    musicEnabled: false,
    musicTimer: null,
    musicStep: 0,
    isFrenzy: false,

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    },

    toggleMute() {
        this.muted = !this.muted;
        if (this.muted) {
            this.stopMusicLoop();
        } else if (this.musicEnabled) {
            this.startMusicLoop();
        }
        return this.muted;
    },

    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        if (this.musicEnabled && !this.muted) {
            this.init();
            this.startMusicLoop();
        } else {
            this.stopMusicLoop();
        }
        return this.musicEnabled;
    },

    setMusicEnabled(enabled) {
        this.musicEnabled = !!enabled;
        if (this.musicEnabled && !this.muted) {
            this.init();
            this.startMusicLoop();
        } else {
            this.stopMusicLoop();
        }
        return this.musicEnabled;
    },

    setFrenzyMode(active) {
        if (this.isFrenzy === !!active) return;
        this.isFrenzy = !!active;
        if (this.musicEnabled && !this.muted) {
            this.stopMusicLoop();
            this.startMusicLoop();
        }
    },

    startMusicLoop() {
        if (this.musicTimer || this.muted || !this.musicEnabled) return;
        const bassPattern = [110, 110, 146.83, 146.83, 130.81, 130.81, 164.81, 146.83];
        const arpPattern = [440, 523.25, 659.25, 523.25, 587.33, 659.25, 783.99, 659.25];
        const intervalMs = this.isFrenzy ? 135 : 220;

        this.musicTimer = setInterval(() => {
            if (this.muted || !this.musicEnabled) return;
            this.init();
            if (!this.ctx || this.ctx.state !== 'running') return;

            const idx = this.musicStep % bassPattern.length;
            const bassFreq = bassPattern[idx] * (this.isFrenzy ? 1.122 : 1);
            const arpFreq = arpPattern[idx] * (this.isFrenzy ? 1.122 : 1);

            this.playTone(bassFreq, 'triangle', 0.16, 0.032);
            if (this.musicStep % 2 === 0 || this.isFrenzy) {
                this.playTone(arpFreq, 'sine', 0.11, 0.018);
            }
            this.musicStep++;
        }, intervalMs);
    },

    stopMusicLoop() {
        if (this.musicTimer) {
            clearInterval(this.musicTimer);
            this.musicTimer = null;
        }
    },

    playTone(freq, type, duration, vol = 0.09) {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (err) {
            // Ignora restricciones de autoplay
        }
    },

    playBell() {
        this.playTone(932, 'sine', 0.35, 0.12);
        setTimeout(() => this.playTone(1864, 'triangle', 0.22, 0.06), 25);
    },

    playCrit() {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 'square', 0.12, 0.07), i * 65);
        });
    },

    playCoin() {
        this.playTone(987.77, 'sine', 0.08, 0.08);
        setTimeout(() => this.playTone(1318.51, 'sine', 0.14, 0.08), 55);
    },

    playSpin() {
        this.playTone(280 + Math.random() * 140, 'sawtooth', 0.04, 0.04);
    },

    playWin() {
        [440, 554.37, 659.25, 880].forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 'triangle', 0.16, 0.09), i * 85);
        });
    },

    playError() {
        this.playTone(180, 'sawtooth', 0.18, 0.07);
    }
};
