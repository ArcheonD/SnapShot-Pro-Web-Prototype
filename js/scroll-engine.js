/* =============================================
   SNAPSHOT PRO WEBSITE — Scroll Engine v3
   Bidirectional: assemble on scroll down,
   disassemble on scroll up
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

    // ---- BIDIRECTIONAL SCROLL REVEALS ----
    const revealElements = document.querySelectorAll('[data-reveal]');

    // Store each element's hidden transform
    const hiddenTransforms = {
        up: 'translateY(60px)',
        down: 'translateY(-60px)',
        left: 'translateX(-80px)',
        right: 'translateX(80px)',
        scale: 'scale(0.8)',
        rotate: 'rotate(-8deg) scale(0.85)'
    };

    // Track active timeouts so we can cancel them
    const pendingTimeouts = new WeakMap();

    // Apply initial hidden state
    revealElements.forEach(el => {
        const dir = el.dataset.reveal;
        el.style.opacity = '0';
        el.style.transform = hiddenTransforms[dir] || 'translateY(60px)';
        el.style.transition = 'none';
    });

    // Enable transitions after layout
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            revealElements.forEach(el => {
                const duration = el.dataset.revealDuration || '0.7s';
                el.style.transition = `opacity ${duration} cubic-bezier(0.16, 1, 0.3, 1), transform ${duration} cubic-bezier(0.16, 1, 0.3, 1)`;
            });
        });
    });

    // Observer that does NOT unobserve — keeps watching both enter and exit
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const el = entry.target;
            const dir = el.dataset.reveal;
            const delay = parseInt(el.dataset.revealDelay || '0', 10);

            // Cancel any pending timeout for this element
            if (pendingTimeouts.has(el)) {
                clearTimeout(pendingTimeouts.get(el));
                pendingTimeouts.delete(el);
            }

            if (entry.isIntersecting) {
                // ASSEMBLE — element entering viewport
                const tid = setTimeout(() => {
                    el.style.opacity = '1';
                    el.style.transform = 'none';
                    el.classList.add('visible');
                    pendingTimeouts.delete(el);
                }, delay);
                pendingTimeouts.set(el, tid);
            } else {
                // DISASSEMBLE — element leaving viewport
                // Only disassemble if it was previously visible
                if (el.classList.contains('visible')) {
                    el.classList.remove('visible');
                    el.style.opacity = '0';
                    el.style.transform = hiddenTransforms[dir] || 'translateY(60px)';
                }
            }
        });
    }, {
        threshold: 0.05,
        rootMargin: '0px 0px -20px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ---- SCROLL EVENT ----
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
    updateProgress();

})();
