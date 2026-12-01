// Escenario Interactivo Canvas con Fondo 3D Low-Poly PS1, Huéspedes Poligonales y Progresión Visual
window.HotelStage = (function () {
    let canvas = null;
    let ctx = null;
    let bgImg = new Image();
    let bgLoaded = false;
    let particles = [];
    let rings = [];
    let shakeTime = 0;
    let shakeIntensity = 0;
    let sceneTime = 0;

    const BUBBLES = ['67!', '✨', '☕', '💎', '♪'];

    let guests = [
        { id: 'ghost', x: 90, yRatio: 0.65, vx: 34, bob: 0, bubble: '', bubbleTtl: 0 },
        { id: 'raccoon', x: 280, yRatio: 0.73, vx: -40, bob: 1.5, bubble: '', bubbleTtl: 0 },
        { id: 'alien', x: 180, yRatio: 0.80, vx: 28, bob: 3.1, bubble: '', bubbleTtl: 0 },
        { id: 'grandpa', x: 130, yRatio: 0.69, vx: 24, bob: 2.2, bubble: '', bubbleTtl: 0, unlockReq: 1000000, buildingId: 'grandpa_lab' },
        { id: 'cat', x: 320, yRatio: 0.84, vx: -48, bob: 4.0, bubble: '', bubbleTtl: 0, unlockReq: 50000000, buildingId: 'arcade_dungeon' }
    ];

    let bonusOrb = null;
    let bonusTimer = 7;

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
                if (dist < 40) {
                    spawnBurst(bonusOrb.x, bonusOrb.y, '#ffe600', 22);
                    spawnRing(bonusOrb.x, bonusOrb.y, '#ffe600');
                    triggerShake(0.2, 5);
                    bonusOrb = null;
                    bonusTimer = 13 + Math.random() * 12;
                    if (onBonusClick) onBonusClick(e.clientX, e.clientY);
                    return;
                }
            }

            spawnBurst(mx, my, '#00f5ff', 10);
            spawnRing(mx, my, '#00f5ff');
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
            const ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
            const spd = 48 + Math.random() * 125;
            particles.push({
                x,
                y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 38,
                size: 3 + Math.random() * 4,
                color,
                life: 0.65 + Math.random() * 0.4
            });
        }
    }

    function spawnRing(x, y, color = '#00f5ff') {
        rings.push({ x, y, r: 8, maxR: 64, color, life: 0.45, maxLife: 0.45 });
    }

    function triggerShake(duration = 0.16, intensity = 4) {
        shakeTime = Math.max(shakeTime, duration);
        shakeIntensity = Math.max(shakeIntensity, intensity);
    }

    function pulseCenter(color, isCrit = false) {
        if (!canvas) return;
        const cx = canvas.width * 0.5;
        const cy = canvas.height * 0.54;
        spawnBurst(cx, cy, color, isCrit ? 22 : 13);
        spawnRing(cx, cy, color);
        if (isCrit) {
            triggerShake(0.22, 6);
        }
    }

    function isGuestUnlocked(g, st) {
        if (!g.unlockReq) return true;
        if (!st) return false;
        const hasBuilding = g.buildingId && st.buildingCounts && st.buildingCounts[g.buildingId] > 0;
        return st.lifetimeEarnings >= g.unlockReq || hasBuilding;
    }

    function drawLowPolyGuest(g, x, y, dir, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(dir * scale, scale);

        if (g.id === 'ghost') {
            // Cuerpo fantasma facetado
            ctx.fillStyle = '#8ef9ff';
            ctx.beginPath();
            ctx.moveTo(0, -24);
            ctx.lineTo(14, -12);
            ctx.lineTo(16, 12);
            ctx.lineTo(8, 7);
            ctx.lineTo(0, 14);
            ctx.lineTo(-8, 7);
            ctx.lineTo(-16, 12);
            ctx.lineTo(-14, -12);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Sombrero de copa
            ctx.fillStyle = '#240046';
            ctx.fillRect(-10, -28, 20, 4);
            ctx.fillRect(-7, -39, 14, 11);
            ctx.fillStyle = '#ff006e';
            ctx.fillRect(-7, -31, 14, 2);

            // Ojos
            ctx.fillStyle = '#090114';
            ctx.fillRect(-6, -12, 4, 5);
            ctx.fillRect(3, -12, 4, 5);
        } else if (g.id === 'raccoon') {
            // Cola rayada
            ctx.fillStyle = '#7c8496';
            ctx.beginPath();
            ctx.moveTo(-12, 4);
            ctx.lineTo(-26, -4);
            ctx.lineTo(-22, 10);
            ctx.closePath();
            ctx.fill();

            // Cuerpo
            ctx.fillStyle = '#8d99ae';
            ctx.beginPath();
            ctx.moveTo(0, -20);
            ctx.lineTo(14, -6);
            ctx.lineTo(12, 13);
            ctx.lineTo(-12, 13);
            ctx.lineTo(-14, -6);
            ctx.closePath();
            ctx.fill();

            // Orejas
            ctx.fillStyle = '#5c6475';
            ctx.beginPath();
            ctx.moveTo(-12, -16); ctx.lineTo(-14, -27); ctx.lineTo(-4, -20); ctx.closePath(); ctx.fill();
            ctx.beginPath();
            ctx.moveTo(12, -16); ctx.lineTo(14, -27); ctx.lineTo(4, -20); ctx.closePath(); ctx.fill();

            // Antifaz
            ctx.fillStyle = '#1d1e2c';
            ctx.fillRect(-11, -13, 22, 7);
            ctx.fillStyle = '#ffe600';
            ctx.fillRect(-7, -11, 4, 3);
            ctx.fillRect(3, -11, 4, 3);

            // Corbata roja VIP
            ctx.fillStyle = '#ff006e';
            ctx.beginPath();
            ctx.moveTo(0, 1); ctx.lineTo(-7, -3); ctx.lineTo(-7, 5); ctx.closePath(); ctx.fill();
            ctx.beginPath();
            ctx.moveTo(0, 1); ctx.lineTo(7, -3); ctx.lineTo(7, 5); ctx.closePath(); ctx.fill();
        } else if (g.id === 'alien') {
            // Antena
            ctx.strokeStyle = '#39ff14';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, -22);
            ctx.lineTo(0, -33);
            ctx.stroke();
            ctx.fillStyle = '#ff006e';
            ctx.beginPath();
            ctx.arc(0, -34, 3.5, 0, Math.PI * 2);
            ctx.fill();

            // Traje
            ctx.fillStyle = '#7209b7';
            ctx.beginPath();
            ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.lineTo(13, 14); ctx.lineTo(-13, 14); ctx.closePath(); ctx.fill();

            // Cabeza low-poly
            ctx.fillStyle = '#39ff14';
            ctx.beginPath();
            ctx.moveTo(0, -24);
            ctx.lineTo(13, -14);
            ctx.lineTo(9, -2);
            ctx.lineTo(-9, -2);
            ctx.lineTo(-13, -14);
            ctx.closePath();
            ctx.fill();

            // Ojos neón
            ctx.fillStyle = '#090114';
            ctx.fillRect(-8, -15, 6, 4);
            ctx.fillRect(2, -15, 6, 4);
        } else if (g.id === 'grandpa') {
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = '#00f5ff';
            ctx.beginPath();
            ctx.moveTo(0, -24); ctx.lineTo(13, -10); ctx.lineTo(11, 13); ctx.lineTo(-11, 13); ctx.lineTo(-13, -10); ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            // Lentes + bigote
            ctx.fillStyle = '#ffe600';
            ctx.fillRect(-8, -14, 6, 4);
            ctx.fillRect(2, -14, 6, 4);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-7, -7, 14, 3);
        } else if (g.id === 'cat') {
            // Gato 32-bit neón
            ctx.fillStyle = '#ff006e';
            ctx.beginPath();
            ctx.moveTo(-12, -10); ctx.lineTo(-13, -24); ctx.lineTo(-4, -14);
            ctx.lineTo(4, -14); ctx.lineTo(13, -24); ctx.lineTo(12, -10);
            ctx.lineTo(14, 12); ctx.lineTo(-14, 12);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ffe600';
            ctx.fillRect(-7, -8, 4, 4);
            ctx.fillRect(3, -8, 4, 4);
        }

        ctx.restore();
    }

    function drawBonusCrystal(orb) {
        const pulse = 1 + Math.sin(orb.phase) * 0.14;
        ctx.save();
        ctx.translate(orb.x, orb.y);
        ctx.scale(pulse, pulse);

        // Halo
        ctx.fillStyle = 'rgba(255, 230, 0, 0.24)';
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffe600';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Estrella/diamante low-poly giratorio
        ctx.rotate(Math.sin(orb.phase * 0.5) * 0.25);
        ctx.fillStyle = '#ffe600';
        ctx.beginPath();
        ctx.moveTo(0, -17);
        ctx.lineTo(12, 0);
        ctx.lineTo(0, 17);
        ctx.lineTo(-12, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff7a8';
        ctx.beginPath();
        ctx.moveTo(0, -17);
        ctx.lineTo(12, 0);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    function render(dt, isFrenzy) {
        if (!ctx || !canvas) return;
        const w = canvas.width;
        const h = canvas.height;
        sceneTime += dt;

        const st = window.HotelState ? window.HotelState.getState() : null;
        const totalRooms = st && st.buildingCounts
            ? Object.values(st.buildingCounts).reduce((a, b) => a + b, 0)
            : 0;

        ctx.save();
        ctx.clearRect(0, 0, w, h);

        // Screen shake durante críticos o Frenesí
        if (shakeTime > 0) {
            shakeTime -= dt;
            const sx = (Math.random() - 0.5) * shakeIntensity * 2;
            const sy = (Math.random() - 0.5) * shakeIntensity * 2;
            ctx.translate(sx, sy);
        } else if (isFrenzy) {
            const sx = (Math.random() - 0.5) * 3;
            const sy = (Math.random() - 0.5) * 3;
            ctx.translate(sx, sy);
        }

        // Fondo 3D low-poly generado
        if (bgLoaded) {
            ctx.drawImage(bgImg, 0, 0, w, h);
            ctx.fillStyle = isFrenzy
                ? `rgba(255, 0, 110, ${0.18 + Math.sin(sceneTime * 14) * 0.08})`
                : 'rgba(10, 0, 24, 0.16)';
            ctx.fillRect(0, 0, w, h);
        } else {
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#1e033d');
            grad.addColorStop(1, '#090016');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);
        }

        // Progresión visual: letrero holográfico cuando hay habitaciones compradas
        if (totalRooms > 0) {
            ctx.save();
            ctx.globalAlpha = 0.65 + Math.sin(sceneTime * 3) * 0.15;
            ctx.fillStyle = isFrenzy ? '#ffe600' : '#00f5ff';
            ctx.font = `bold ${Math.max(10, Math.round(w * 0.026))}px monospace`;
            ctx.textAlign = 'center';
            ctx.fillText(`★ NIVEL ${totalRooms} · HOTEL 67 ★`, w * 0.5, h * 0.12);
            ctx.restore();
        }

        // Lluvia de partículas ambientales en Frenesí
        if (isFrenzy && Math.random() < 0.45) {
            particles.push({
                x: Math.random() * w,
                y: -6,
                vx: (Math.random() - 0.5) * 35,
                vy: 90 + Math.random() * 90,
                size: 4,
                color: Math.random() < 0.5 ? '#ffe600' : '#ff006e',
                life: 1.2
            });
        }

        // Huéspedes poligonales animados con snap PS1
        const guestScale = Math.max(0.75, w / 440);
        guests.forEach((g) => {
            if (!isGuestUnlocked(g, st)) return;

            g.x += g.vx * dt * (isFrenzy ? 2.2 : 1);
            g.bob += dt * (isFrenzy ? 9.5 : 4.5);
            if (g.x < 34) { g.x = 34; g.vx = Math.abs(g.vx); }
            if (g.x > w - 34) { g.x = w - 34; g.vx = -Math.abs(g.vx); }

            // Bocadillo ocasional
            if (g.bubbleTtl > 0) {
                g.bubbleTtl -= dt;
            } else if (Math.random() < dt * 0.12) {
                g.bubble = BUBBLES[Math.floor(Math.random() * BUBBLES.length)];
                g.bubbleTtl = 2.2;
            }

            const baseY = h * g.yRatio;
            const drawX = Math.round(g.x / 2) * 2;
            const drawY = Math.round((baseY + Math.sin(g.bob) * 5) / 2) * 2;
            const dir = g.vx >= 0 ? 1 : -1;

            // Sombra
            ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
            ctx.beginPath();
            ctx.ellipse(drawX, baseY + 15 * guestScale, 15 * guestScale, 5.5 * guestScale, 0, 0, Math.PI * 2);
            ctx.fill();

            drawLowPolyGuest(g, drawX, drawY, dir, guestScale);

            if (g.bubbleTtl > 0) {
                ctx.save();
                ctx.fillStyle = 'rgba(16, 0, 36, 0.88)';
                ctx.strokeStyle = '#00f5ff';
                ctx.lineWidth = 1.5;
                const bx = drawX;
                const by = drawY - 36 * guestScale;
                ctx.beginPath();
                ctx.roundRect(bx - 18, by - 11, 36, 20, 6);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#ffe600';
                ctx.font = 'bold 11px monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(g.bubble, bx, by);
                ctx.restore();
            }
        });

        // Orbe/Cristal VIP Dorado clickeable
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
            drawBonusCrystal(bonusOrb);

            if (bonusOrb.ttl <= 0) {
                bonusOrb = null;
                bonusTimer = 13 + Math.random() * 12;
            }
        }

        // Ondas expansivas
        for (let i = rings.length - 1; i >= 0; i--) {
            const r = rings[i];
            r.life -= dt;
            if (r.life <= 0) {
                rings.splice(i, 1);
                continue;
            }
            const progress = 1 - r.life / r.maxLife;
            const rad = r.r + (r.maxR - r.r) * progress;
            ctx.save();
            ctx.globalAlpha = 1 - progress;
            ctx.strokeStyle = r.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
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
        ctx.restore();
    }

    return { init, render, pulseCenter, triggerShake, resize };
})();
