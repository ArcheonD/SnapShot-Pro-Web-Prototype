/* =============================================
   SNAPSHOT PRO WEBSITE — Scroll Engine
   Directional reveals, parallax, progress bar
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
    // Elements with data-reveal="up|down|left|right|scale|rotate"
    const revealElements = document.querySelectorAll('[data-reveal]');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = parseInt(entry.target.dataset.revealDelay || '0', 10);
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ---- PARALLAX LAYERS ----
    // Elements with data-parallax="speed" move on scroll
    const parallaxEls = document.querySelectorAll('[data-parallax]');

    function updateParallax() {
        const scrollY = window.scrollY;
        parallaxEls.forEach(el => {
            const speed = parseFloat(el.dataset.parallax) || 0.1;
            const rect = el.getBoundingClientRect();
            const centerY = rect.top + rect.height / 2;
            const viewCenter = window.innerHeight / 2;
            const offset = (centerY - viewCenter) * speed;
            el.style.transform = `translateY(${offset}px)`;
        });
    }

    // ---- SCROLL EVENT (throttled via rAF) ----
    let ticking = false;

    function onScroll() {
        if (!ticking) {
            requestAnimationFrame(() => {
                updateProgress();
                updateParallax();
                ticking = false;
            });
            ticking = true;
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });

    // Initial call
    updateProgress();

})();
