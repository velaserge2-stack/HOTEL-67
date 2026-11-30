// Sintetizador procedural retro (Web Audio API) - Sin archivos externos
window.AudioSys = {
    ctx: null,
    muted: false,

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
        return this.muted;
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
