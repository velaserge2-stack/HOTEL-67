// Escenario Interactivo Canvas con Fondo 3D Low-Poly PS1, Huéspedes Animados y Partículas
window.HotelStage = (function () {
    let canvas = null;
    let ctx = null;
    let bgImg = new Image();
    let bgLoaded = false;
    let particles = [];
    let guests = [
        { x: 90, y: 230, vx: 36, icon: '👻', name: 'Fantasma', bob: 0 },
        { x: 280, y: 255, vx: -42, icon: '🦝', name: 'Skins', bob: 1.5 },
        { x: 180, y: 270, vx: 28, icon: '👽', name: 'Zorgon', bob: 3.1 }
    ];
    let bonusOrb = null;
    let bonusTimer = 8;

    function init(onBonusClick) {
        canvas = document.getElementById('lobby-canvas');
        if (!canvas) return;
        ctx = canvas.getContext('2d');

        const bgSourceEl = document.getElementById('lobby-bg-source');
        bgImg.onload = () => { bgLoaded = true; };
        if (bgSourceEl && bgSourceEl.getAttribute('src')) {
            bgImg.src = bgSourceEl.getAttribute('src');
        } else {
            bgImg.src = 'assets/lobby_bg.jpg';
        }

        resize();
        window.addEventListener('resize', resize);

        canvas.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const mx = (e.clientX - rect.left) * scaleX;
            const my = (e.clientY - rect.top) * scaleY;

            if (bonusOrb) {
                const dist = Math.hypot(mx - bonusOrb.x, my - bonusOrb.y);
                if (dist < 38) {
                    spawnBurst(bonusOrb.x, bonusOrb.y, '#ffe600', 18);
                    bonusOrb = null;
                    bonusTimer = 14 + Math.random() * 14;
                    if (onBonusClick) onBonusClick(e.clientX, e.clientY);
                    return;
                }
            }

            // Clic en cualquier parte del lobby también cuenta como interacción con partículas
            spawnBurst(mx, my, '#00f5ff', 8);
            const bellBtn = document.getElementById('main-bell-btn');
            if (bellBtn) bellBtn.click();
        });
    }

    function resize() {
        if (!canvas || !canvas.parentElement) return;
        const w = Math.max(320, Math.floor(canvas.parentElement.clientWidth));
        const h = Math.max(240, Math.floor(w * 0.75));
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
    }

    function spawnBurst(x, y, color = '#ffe600', count = 12) {
        for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
            const spd = 45 + Math.random() * 110;
            particles.push({
                x,
                y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 35,
                size: 3 + Math.random() * 4,
                color,
                life: 0.7 + Math.random() * 0.35
            });
        }
    }

    function pulseCenter(color) {
        if (!canvas) return;
        spawnBurst(canvas.width * 0.5, canvas.height * 0.54, color, 14);
    }

    function render(dt, isFrenzy) {
        if (!ctx || !canvas) return;
        const w = canvas.width;
        const h = canvas.height;

        ctx.clearRect(0, 0, w, h);

        // Fondo 3D low-poly generado
        if (bgLoaded) {
            ctx.drawImage(bgImg, 0, 0, w, h);
            ctx.fillStyle = isFrenzy ? 'rgba(255, 0, 110, 0.22)' : 'rgba(10, 0, 24, 0.18)';
            ctx.fillRect(0, 0, w, h);
        } else {
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#1e033d');
            grad.addColorStop(1, '#090016');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
        }

        // Huéspedes animados con ligero PS1 vertex-snap jitter
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        guests.forEach((g, idx) => {
            g.x += g.vx * dt * (isFrenzy ? 2.2 : 1);
            g.bob += dt * (isFrenzy ? 9 : 4.5);
            if (g.x < 34) { g.x = 34; g.vx = Math.abs(g.vx); }
            if (g.x > w - 34) { g.x = w - 34; g.vx = -Math.abs(g.vx); }

            const baseY = h * (0.66 + idx * 0.08);
            // Snap a rejilla de 2px estilo PS1
            const drawX = Math.round(g.x / 2) * 2;
            const drawY = Math.round((baseY + Math.sin(g.bob) * 6) / 2) * 2;

            ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
            ctx.beginPath();
            ctx.ellipse(drawX, baseY + 14, 15, 6, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.font = `${Math.round(w * 0.068)}px sans-serif`;
            ctx.fillText(g.icon, drawX, drawY);
        });

        // Orbe/Propina VIP Dorada clickeable
        if (!bonusOrb) {
            bonusTimer -= dt;
            if (bonusTimer <= 0) {
                bonusOrb = {
                    x: 55 + Math.random() * (w - 110),
                    y: 55 + Math.random() * (h * 0.45),
                    ttl: 9,
                    phase: 0
                };
            }
        } else {
            bonusOrb.ttl -= dt;
            bonusOrb.phase += dt * 6;
            const pulse = 1 + Math.sin(bonusOrb.phase) * 0.14;
            ctx.save();
            ctx.translate(bonusOrb.x, bonusOrb.y);
            ctx.scale(pulse, pulse);
            ctx.fillStyle = 'rgba(255, 230, 0, 0.28)';
            ctx.beginPath();
            ctx.arc(0, 0, 26, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffe600';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.font = '26px sans-serif';
            ctx.fillText('🌟', 0, 1);
            ctx.restore();

            if (bonusOrb.ttl <= 0) {
                bonusOrb = null;
                bonusTimer = 14 + Math.random() * 12;
            }
        }

        // Partículas poligonales retro
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 180 * dt;
            p.life -= dt;
            if (p.life <= 0) {
                particles.splice(i, 1);
                continue;
            }
            ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
        ctx.globalAlpha = 1;
    }

    return { init, render, pulseCenter, resize };
})();
