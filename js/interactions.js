/* =============================================
   SNAPSHOT PRO WEBSITE — Interactions v2
   Magnetic buttons, card tilts, cursor glow,
   editor tools, keyboard shortcuts, toggles,
   enhanced motion
   ============================================= */

(function () {
    'use strict';

    const isTouch = 'ontouchstart' in window;

    // ---- CURSOR GLOW (lerped) ----
    const cursorGlow = document.getElementById('cursorGlow');

    if (!isTouch && cursorGlow) {
        let glowX = 0, glowY = 0;
        let targetX = 0, targetY = 0;

        document.addEventListener('mousemove', (e) => {
            targetX = e.clientX;
            targetY = e.clientY;
        });

        function lerpGlow() {
            glowX += (targetX - glowX) * 0.12;
            glowY += (targetY - glowY) * 0.12;
            cursorGlow.style.left = glowX + 'px';
            cursorGlow.style.top = glowY + 'px';
            requestAnimationFrame(lerpGlow);
        }
        requestAnimationFrame(lerpGlow);

        // Show glow when hovering interactive areas
        const glowTargets = document.querySelectorAll('.glass-card, .bento-card, .ew-canvas, .comparison-table-wrap');
        glowTargets.forEach(el => {
            el.addEventListener('mouseenter', () => cursorGlow.classList.add('visible'));
            el.addEventListener('mouseleave', () => cursorGlow.classList.remove('visible'));
        });
    }

    // ---- MAGNETIC BUTTONS ----
    if (!isTouch) {
        document.querySelectorAll('.magnetic-btn').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
            });

            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
                btn.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                setTimeout(() => { btn.style.transition = ''; }, 500);
            });
        });
    }

    // ---- CARD 3D TILT ----
    if (!isTouch) {
        const tiltCards = document.querySelectorAll('.bento-card, .privacy-item, .delight-card, .editor-feat-card, .shortcut-group');

        tiltCards.forEach(card => {
            card.style.transition = 'transform 0.2s ease';

            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                const tiltX = (y - 0.5) * -8;
                const tiltY = (x - 0.5) * 8;
                card.style.transform = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }

    // ---- ORB PARALLAX (mouse lerp) ----
    if (!isTouch) {
        const orbs = document.querySelectorAll('.orb');
        let mX = 0.5, mY = 0.5, oX = 0.5, oY = 0.5;

        document.addEventListener('mousemove', (e) => {
            mX = e.clientX / window.innerWidth;
            mY = e.clientY / window.innerHeight;
        });

        function lerpOrbs() {
            oX += (mX - oX) * 0.012;
            oY += (mY - oY) * 0.012;
            const dx = (oX - 0.5) * 60;
            const dy = (oY - 0.5) * 60;
            orbs.forEach((orb, i) => {
                const f = (i + 1) * 0.7;
                orb.style.transform = `translate(${dx * f}px, ${dy * f}px)`;
            });
            requestAnimationFrame(lerpOrbs);
        }
        requestAnimationFrame(lerpOrbs);
    }

    // ---- NEW EDITOR TOOL SWITCHING ----
    const ewTools = document.querySelectorAll('.ew-tool[data-tool]');
    const ewAnnotationMap = {
        pen: ['annHighlight'],
        arrow: ['annArrow'],
        rectangle: ['annRect'],
        circle: ['annCircle'],
        text: ['annText'],
        highlight: ['annHighlight'],
        blur: ['annBlur'],
        crop: [],
        stamps: ['annArrow', 'annText']
    };
    const allEwAnnIds = ['annArrow', 'annRect', 'annText', 'annBlur', 'annHighlight', 'annCircle'];

    ewTools.forEach(btn => {
        btn.addEventListener('click', () => {
            ewTools.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const tool = btn.dataset.tool;
            const visible = ewAnnotationMap[tool] || [];

            allEwAnnIds.forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                if (visible.includes(id)) {
                    el.style.opacity = '1';
                    el.style.transform = 'scale(1)';
                } else {
                    el.style.opacity = '0.08';
                    el.style.transform = 'scale(0.95)';
                }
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

    // ---- TOGGLE SWITCHES ----
    document.querySelectorAll('.toggle-switch').forEach(toggle => {
        toggle.style.cursor = 'pointer';
        toggle.addEventListener('click', () => toggle.classList.toggle('on'));
    });

    // ---- PANEL TAG TOGGLE ----
    document.querySelectorAll('.panel-tag').forEach(tag => {
        tag.style.cursor = 'pointer';
        tag.addEventListener('click', () => tag.classList.toggle('active'));
    });

    // ---- FLOATING BADGES ANIMATION ----
    const floatingBadges = document.querySelectorAll('.floating-badge');

    if (!isTouch && floatingBadges.length > 0) {
        function animateFloats() {
            const t = performance.now() / 1000;
            floatingBadges.forEach((badge, i) => {
                const speed = parseFloat(badge.dataset.floatSpeed) || 1;
                const y = Math.sin(t * speed + i * 1.8) * 15;
                const x = Math.cos(t * speed * 0.6 + i * 2.2) * 10;
                badge.style.transform = `translate(${x}px, ${y}px)`;
            });
            requestAnimationFrame(animateFloats);
        }
        requestAnimationFrame(animateFloats);
    }

    // ---- TOUCH: TAP TO EXPAND BENTO CARDS ----
    if (isTouch) {
        document.querySelectorAll('.bento-card').forEach(card => {
            card.addEventListener('click', () => {
                // Toggle expanded state on tap (for cards with visuals)
                const visual = card.querySelector('.bento-visual');
                if (visual) {
                    visual.style.maxHeight = visual.style.maxHeight ? '' : visual.scrollHeight + 'px';
                }
            });
        });

        // Swipe-friendly vitals: tap to randomize
        document.querySelectorAll('.vital').forEach(vital => {
            vital.style.cursor = 'pointer';
        });
    }

    // ---- COMPARISON TABLE ROW HOVER ----
    document.querySelectorAll('.comparison-table tbody tr').forEach(row => {
        row.addEventListener('mouseenter', () => row.classList.add('hovered'));
        row.addEventListener('mouseleave', () => row.classList.remove('hovered'));
    });

    // ---- COLOR SWATCH CLICKS (editor props demo) ----
    document.querySelectorAll('.ew-color').forEach(swatch => {
        swatch.addEventListener('click', () => {
            document.querySelectorAll('.ew-color').forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');
        });
    });

    // ---- PILL CLICKS (editor props demo) ----
    document.querySelectorAll('.ew-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('.ew-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
        });
    });

})();
