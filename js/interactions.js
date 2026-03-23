/* =============================================
   SNAPSHOT PRO WEBSITE — Interactions
   Magnetic buttons, card tilts, cursor glow,
   editor tools, keyboard shortcuts, toggle switches
   ============================================= */

(function () {
    'use strict';

    const isTouch = 'ontouchstart' in window;

    // ---- CURSOR GLOW ----
    const cursorGlow = document.getElementById('cursorGlow');

    if (!isTouch && cursorGlow) {
        let glowX = 0, glowY = 0;
        let targetX = 0, targetY = 0;

        document.addEventListener('mousemove', (e) => {
            targetX = e.clientX;
            targetY = e.clientY;
        });

        function lerpGlow() {
            glowX += (targetX - glowX) * 0.15;
            glowY += (targetY - glowY) * 0.15;
            cursorGlow.style.left = glowX + 'px';
            cursorGlow.style.top = glowY + 'px';
            requestAnimationFrame(lerpGlow);
        }
        requestAnimationFrame(lerpGlow);

        // Show glow on glass cards
        document.querySelectorAll('.glass-card, .bento-card').forEach(card => {
            card.addEventListener('mouseenter', () => cursorGlow.classList.add('visible'));
            card.addEventListener('mouseleave', () => cursorGlow.classList.remove('visible'));
        });
    }

    // ---- MAGNETIC BUTTONS ----
    if (!isTouch) {
        document.querySelectorAll('.magnetic-btn').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
            });

            btn.addEventListener('mouseleave', () => {
                btn.style.transform = 'translate(0, 0)';
                btn.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                setTimeout(() => { btn.style.transition = ''; }, 400);
            });
        });
    }

    // ---- CARD 3D TILT ----
    if (!isTouch) {
        const tiltCards = document.querySelectorAll('.bento-card, .feature-card, .privacy-item, .delight-card, .export-card, .editor-feat-card');

        tiltCards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                const tiltX = (y - 0.5) * -6;
                const tiltY = (x - 0.5) * 6;
                card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-2px)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }

    // ---- ORB PARALLAX (mouse-based lerp) ----
    if (!isTouch) {
        const orbs = document.querySelectorAll('.orb');
        let mouseNormX = 0.5, mouseNormY = 0.5;
        let orbX = 0.5, orbY = 0.5;

        document.addEventListener('mousemove', (e) => {
            mouseNormX = e.clientX / window.innerWidth;
            mouseNormY = e.clientY / window.innerHeight;
        });

        function lerpOrbs() {
            orbX += (mouseNormX - orbX) * 0.015;
            orbY += (mouseNormY - orbY) * 0.015;
            const offsetX = (orbX - 0.5) * 50;
            const offsetY = (orbY - 0.5) * 50;

            orbs.forEach((orb, i) => {
                const factor = (i + 1) * 0.6;
                orb.style.transform = `translate(${offsetX * factor}px, ${offsetY * factor}px)`;
            });
            requestAnimationFrame(lerpOrbs);
        }
        requestAnimationFrame(lerpOrbs);
    }

    // ---- EDITOR TOOL SWITCHING ----
    const toolBtns = document.querySelectorAll('.editor-tool-btn');
    const annotationMap = {
        pen: ['annHighlight'],
        arrow: ['annArrow'],
        rectangle: ['annRect'],
        circle: ['annRect'],
        text: ['annText'],
        highlight: ['annHighlight'],
        blur: ['annBlur'],
        pixelate: ['annBlur'],
        crop: [],
        stamps: ['annArrow', 'annText']
    };
    const allAnnotationIds = ['annArrow', 'annRect', 'annText', 'annBlur', 'annHighlight'];

    toolBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            toolBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const tool = btn.dataset.tool;
            const visibleIds = annotationMap[tool] || [];

            allAnnotationIds.forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                el.style.opacity = visibleIds.includes(id) ? '1' : '0.1';
                el.style.transition = 'opacity 0.4s ease';
            });
        });
    });

    // ---- INTERACTIVE KEYBOARD SHORTCUTS ----
    const shortcutRows = document.querySelectorAll('.shortcut-row[data-keys]');

    document.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();

        shortcutRows.forEach(row => {
            const keys = row.dataset.keys.split(',');
            const match = keys.some(k => {
                if (k === 'control') return e.ctrlKey;
                if (k === 'alt') return e.altKey;
                if (k === 'shift') return e.shiftKey;
                if (k === 'delete') return key === 'delete';
                return key === k.toLowerCase();
            });

            if (match) {
                row.classList.add('active');
                setTimeout(() => row.classList.remove('active'), 800);
            }
        });
    });

    // ---- TOGGLE SWITCHES (interactive demo) ----
    document.querySelectorAll('.toggle-switch').forEach(toggle => {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('on');
        });
    });

    // ---- PANEL TAG TOGGLE ----
    document.querySelectorAll('.panel-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            tag.classList.toggle('active');
        });
    });

    // ---- FLOATING BADGES (parallax on scroll) ----
    const floatingBadges = document.querySelectorAll('.floating-badge');

    if (!isTouch && floatingBadges.length > 0) {
        function animateFloats() {
            const t = performance.now() / 1000;
            floatingBadges.forEach((badge, i) => {
                const speed = parseFloat(badge.dataset.floatSpeed) || 1;
                const y = Math.sin(t * speed + i * 1.5) * 12;
                const x = Math.cos(t * speed * 0.7 + i * 2) * 8;
                badge.style.transform = `translate(${x}px, ${y}px)`;
            });
            requestAnimationFrame(animateFloats);
        }
        requestAnimationFrame(animateFloats);
    }

    // ---- COMPARISON TABLE ROW HOVER ----
    const tableRows = document.querySelectorAll('.comparison-table tbody tr');
    tableRows.forEach(row => {
        row.addEventListener('mouseenter', () => row.classList.add('hovered'));
        row.addEventListener('mouseleave', () => row.classList.remove('hovered'));
    });

})();
