/* =============================================
   SNAPSHOT PRO WEBSITE — Confetti Particle System
   Physics-based confetti on CTA clicks
   ============================================= */

(function () {
    'use strict';

    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId = null;
    let isAnimating = false;

    // Colors matching the extension's accent palette
    const COLORS = [
        '#818cf8', // accent-primary
        '#a78bfa', // accent-secondary
        '#ec4899', // capture
        '#06b6d4', // shape
        '#f59e0b', // typography
        '#10b981', // transform
        '#ef4444', // actions
        '#3b82f6', // layers
        '#14b8a6', // dev
        '#34d399', // success
    ];

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class Particle {
        constructor(x, y, type) {
            this.x = x;
            this.y = y;
            this.type = type; // 'rect', 'circle', 'line'
            this.color = COLORS[Math.floor(Math.random() * COLORS.length)];

            // Size
            this.w = Math.random() * 8 + 4;
            this.h = Math.random() * 6 + 3;

            // Velocity
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 4;
            this.vx = Math.cos(angle) * speed * (Math.random() * 0.5 + 0.75);
            this.vy = Math.sin(angle) * speed - Math.random() * 6; // Bias upward

            // Physics
            this.gravity = 0.15 + Math.random() * 0.1;
            this.friction = 0.98;
            this.rotation = Math.random() * 360;
            this.rotationSpeed = (Math.random() - 0.5) * 12;

            // Lifetime
            this.life = 1;
            this.decay = 0.008 + Math.random() * 0.008;

            // Wobble (for falling effect)
            this.wobble = Math.random() * 10;
            this.wobbleSpeed = 0.05 + Math.random() * 0.05;
        }

        update() {
            this.vy += this.gravity;
            this.vx *= this.friction;

            this.x += this.vx + Math.sin(this.wobble) * 0.5;
            this.y += this.vy;

            this.rotation += this.rotationSpeed;
            this.wobble += this.wobbleSpeed;

            this.life -= this.decay;

            return this.life > 0;
        }

        draw(ctx) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation * Math.PI / 180);
            ctx.globalAlpha = Math.max(0, this.life);
            ctx.fillStyle = this.color;

            if (this.type === 'rect') {
                ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
            } else if (this.type === 'circle') {
                ctx.beginPath();
                ctx.arc(0, 0, this.w / 2, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // Line/streak
                ctx.strokeStyle = this.color;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(-this.w / 2, 0);
                ctx.lineTo(this.w / 2, 0);
                ctx.stroke();
            }

            ctx.restore();
        }
    }

    function spawnConfetti(x, y, count) {
        const types = ['rect', 'circle', 'line'];
        for (let i = 0; i < count; i++) {
            const type = types[Math.floor(Math.random() * types.length)];
            particles.push(new Particle(x, y, type));
        }

        if (!isAnimating) {
            isAnimating = true;
            animate();
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles = particles.filter(p => {
            const alive = p.update();
            if (alive) p.draw(ctx);
            return alive;
        });

        if (particles.length > 0) {
            animationId = requestAnimationFrame(animate);
        } else {
            isAnimating = false;
            cancelAnimationFrame(animationId);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    // ---- CONFETTI TRIGGERS ----
    document.querySelectorAll('.confetti-trigger').forEach(el => {
        el.addEventListener('click', (e) => {
            const rect = el.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;

            // Burst from button center
            spawnConfetti(x, y, 60);

            // Secondary burst slightly delayed
            setTimeout(() => spawnConfetti(x, y, 30), 150);
        });
    });

    // Expose globally for potential use
    window.spawnConfetti = spawnConfetti;

})();
