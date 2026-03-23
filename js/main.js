/* =============================================
   SNAPSHOT PRO WEBSITE — Main JS
   Scroll reveals, navbar, orb parallax, vitals
   ============================================= */

(function () {
    'use strict';

    // ---- NAVBAR SCROLL STATE ----
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('navHamburger');
    const mobileNav = document.getElementById('mobileNav');

    let lastScrollY = 0;

    function handleScroll() {
        const scrollY = window.scrollY;

        // Add scrolled class after passing hero
        if (scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScrollY = scrollY;
    }

    window.addEventListener('scroll', handleScroll, { passive: true });

    // ---- MOBILE NAV ----
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            mobileNav.classList.toggle('open');
        });

        // Close on link click
        mobileNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                mobileNav.classList.remove('open');
            });
        });
    }

    // ---- SCROLL REVEAL ----
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                // Stagger delay based on sibling index
                const parent = entry.target.parentElement;
                const siblings = parent ? Array.from(parent.querySelectorAll('.reveal')) : [];
                const index = siblings.indexOf(entry.target);
                const delay = Math.max(0, index) * 80;

                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);

                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ---- ORB PARALLAX (mouse-based) ----
    const orbs = document.querySelectorAll('.orb');
    let mouseX = 0.5;
    let mouseY = 0.5;
    let currentX = 0.5;
    let currentY = 0.5;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX / window.innerWidth;
        mouseY = e.clientY / window.innerHeight;
    });

    function lerpOrbs() {
        // Smooth lerp toward mouse position
        currentX += (mouseX - currentX) * 0.02;
        currentY += (mouseY - currentY) * 0.02;

        const offsetX = (currentX - 0.5) * 40;
        const offsetY = (currentY - 0.5) * 40;

        orbs.forEach((orb, i) => {
            const factor = (i + 1) * 0.5;
            orb.style.transform = `translate(${offsetX * factor}px, ${offsetY * factor}px)`;
        });

        requestAnimationFrame(lerpOrbs);
    }

    // Only run orb parallax on non-touch devices
    if (!('ontouchstart' in window)) {
        requestAnimationFrame(lerpOrbs);
    }

    // ---- VITALS COUNT-UP ----
    const vitalTargets = {
        vitalLCP: { value: 1.8, suffix: 's', decimals: 1 },
        vitalFID: { value: 42, suffix: 'ms', decimals: 0 },
        vitalCLS: { value: 0.03, suffix: '', decimals: 2 },
        vitalRAM: { value: 24, suffix: ' MB', decimals: 0 }
    };

    let vitalsAnimated = false;

    const vitalsSection = document.getElementById('devtools');
    if (vitalsSection) {
        const vitalsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !vitalsAnimated) {
                    vitalsAnimated = true;
                    animateVitals();
                    vitalsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        vitalsObserver.observe(vitalsSection);
    }

    function animateVitals() {
        Object.entries(vitalTargets).forEach(([id, config]) => {
            const el = document.getElementById(id);
            if (!el) return;

            const duration = 1500;
            const start = performance.now();

            function tick(now) {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = config.value * eased;

                el.textContent = current.toFixed(config.decimals) + config.suffix;

                if (progress < 1) {
                    requestAnimationFrame(tick);
                }
            }

            requestAnimationFrame(tick);
        });
    }

    // ---- SMOOTH SCROLL for anchor links ----
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

})();
