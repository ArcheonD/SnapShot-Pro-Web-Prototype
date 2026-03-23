/* =============================================
   SNAPSHOT PRO WEBSITE — Interactions
   Card tilts, cursor glow, editor tool switching
   ============================================= */

(function () {
    'use strict';

    // Skip all interactions on touch devices
    if ('ontouchstart' in window) return;

    // ---- CURSOR GLOW ----
    const cursorGlow = document.getElementById('cursorGlow');
    let glowVisible = false;

    document.addEventListener('mousemove', (e) => {
        if (cursorGlow) {
            cursorGlow.style.left = e.clientX + 'px';
            cursorGlow.style.top = e.clientY + 'px';
        }
    });

    // Show glow only when hovering over glass cards
    document.querySelectorAll('.glass-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            if (cursorGlow) cursorGlow.classList.add('visible');
        });
        card.addEventListener('mouseleave', () => {
            if (cursorGlow) cursorGlow.classList.remove('visible');
        });
    });

    // ---- CARD 3D TILT ----
    const tiltCards = document.querySelectorAll('.feature-card, .privacy-card, .delight-card, .export-card');

    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;

            const tiltX = (y - 0.5) * -5; // max 5deg
            const tiltY = (x - 0.5) * 5;

            card.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-2px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0)';
        });
    });

    // ---- EDITOR TOOL SWITCHING ----
    const toolBtns = document.querySelectorAll('.editor-tool-btn');
    const annotations = {
        pen: ['annArrow'],       // show arrow for pen as proxy
        arrow: ['annArrow'],
        rectangle: ['annRect'],
        circle: ['annRect'],     // show rect as proxy
        text: ['annText'],
        highlight: ['annText'],
        blur: ['annBlur'],
        crop: [],
        stamps: ['annArrow', 'annText']
    };

    // All annotation IDs
    const allAnns = ['annArrow', 'annRect', 'annText', 'annBlur'];

    toolBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            toolBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const tool = btn.dataset.tool;
            const visible = annotations[tool] || [];

            // Show/hide annotations
            allAnns.forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                if (visible.includes(id)) {
                    el.style.opacity = '1';
                } else {
                    el.style.opacity = '0.15';
                }
            });
        });
    });

    // ---- TERMINAL LINE ANIMATION ----
    const terminalLines = document.querySelectorAll('.terminal-line');
    const terminalObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const lines = entry.target.querySelectorAll('.terminal-line');
                lines.forEach((line, i) => {
                    line.style.opacity = '0';
                    line.style.transform = 'translateX(-10px)';
                    line.style.transition = `all 400ms cubic-bezier(0.16, 1, 0.3, 1) ${i * 150}ms`;

                    setTimeout(() => {
                        line.style.opacity = '1';
                        line.style.transform = 'translateX(0)';
                    }, 50);
                });
                terminalObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    const terminalCard = document.querySelector('.dev-terminal-card');
    if (terminalCard) {
        terminalObserver.observe(terminalCard);
    }

    // ---- NAV ACTIVE STATE ----
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === '#' + id) {
                        link.style.color = 'var(--text-primary)';
                    } else {
                        link.style.color = '';
                    }
                });
            }
        });
    }, {
        threshold: 0.2,
        rootMargin: '-80px 0px -50% 0px'
    });

    sections.forEach(section => sectionObserver.observe(section));

})();
