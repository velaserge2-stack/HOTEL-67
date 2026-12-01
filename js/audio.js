// Sintetizador procedural retro (Web Audio API) - SFX + Música Synthwave/Chiptune
window.AudioSys = {
    ctx: null,
    muted: false,
    musicEnabled: false,
    musicTimer: null,
    musicStep: 0,
    isFrenzy: false,
    lastHoverTs: 0,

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

    playHover() {
        if (this.muted) return;
        const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        if (now - this.lastHoverTs < 60) return;
        this.lastHoverTs = now;
        this.playTone(1520, 'sine', 0.03, 0.024);
    },

    playMenuClick() {
        this.playTone(660, 'triangle', 0.055, 0.065);
        setTimeout(() => this.playTone(990, 'sine', 0.075, 0.06), 38);
    },

    playMenuClose() {
        this.playTone(520, 'triangle', 0.06, 0.055);
        setTimeout(() => this.playTone(340, 'sine', 0.09, 0.05), 45);
    },

    playBuy() {
        this.playTone(784, 'square', 0.04, 0.045);
        setTimeout(() => this.playTone(1174.66, 'triangle', 0.1, 0.07), 36);
        setTimeout(() => this.playTone(1567.98, 'sine', 0.19, 0.075), 76);
    },

    playFanfare() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.playTone(freq, 'triangle', 0.22, 0.075);
                this.playTone(freq * 1.5, 'sine', 0.16, 0.028);
            }, i * 80);
        });
        setTimeout(() => {
            this.playTone(523.25, 'triangle', 0.36, 0.055);
            this.playTone(659.25, 'triangle', 0.36, 0.055);
            this.playTone(1046.5, 'sine', 0.42, 0.075);
        }, 330);
    },

    playOrb() {
        const notes = [1046.5, 1318.51, 1567.98, 2093.0];
        notes.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 'sine', 0.15, 0.055), i * 42);
        });
    },

    playBell() {
        // Campana de hotel retro con transiente metálico y armónicos ricos
        this.playTone(2796, 'triangle', 0.035, 0.048);
        this.playTone(932.33, 'sine', 0.42, 0.115);
        setTimeout(() => this.playTone(1864.66, 'triangle', 0.27, 0.058), 18);
        setTimeout(() => this.playTone(2573.2, 'sine', 0.19, 0.032), 28);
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
