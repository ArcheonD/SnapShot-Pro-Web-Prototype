/* =============================================
   SNAPSHOT PRO WEBSITE — Scroll Engine v2
   Directional reveals with proper assembly,
   parallax, progress bar
   ============================================= */

(function () {
    'use strict';

    // ---- SCROLL PROGRESS BAR ----
    const progressBar = document.getElementById('scrollProgress');

    function updateProgress() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? scrollTop / docHeight : 0;
        if (progressBar) {
            progressBar.style.setProperty('--scroll', progress);
        }
    }

    // ---- DIRECTIONAL SCROLL REVEALS ----
    // Uses IntersectionObserver with a lower threshold for earlier trigger
    const revealElements = document.querySelectorAll('[data-reveal]');

    // Apply initial hidden state via JS to prevent FOUC
    revealElements.forEach(el => {
        const dir = el.dataset.reveal;
        const transforms = {
            up: 'translateY(60px)',
            down: 'translateY(-60px)',
            left: 'translateX(-80px)',
            right: 'translateX(80px)',
            scale: 'scale(0.8)',
            rotate: 'rotate(-8deg) scale(0.85)'
        };
        el.style.opacity = '0';
        el.style.transform = transforms[dir] || 'translateY(60px)';
        el.style.transition = 'none'; // Prevent flash
    });

    // Force a reflow then enable transitions
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            revealElements.forEach(el => {
                const duration = el.dataset.revealDuration || '0.8s';
                el.style.transition = `opacity ${duration} cubic-bezier(0.16, 1, 0.3, 1), transform ${duration} cubic-bezier(0.16, 1, 0.3, 1)`;
            });
        });
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const delay = parseInt(el.dataset.revealDelay || '0', 10);

                setTimeout(() => {
                    el.style.opacity = '1';
                    el.style.transform = 'none';
                    el.classList.add('visible');
                }, delay);

                revealObserver.unobserve(el);
            }
        });
    }, {
        threshold: 0.05,
        rootMargin: '0px 0px -30px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ---- SCROLL EVENT (throttled via rAF) ----
    let ticking = false;

    function onScroll() {
        if (!ticking) {
            requestAnimationFrame(() => {
                updateProgress();
                ticking = false;
            });
            ticking = true;
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });

    // Initial call
    updateProgress();

})();
