/* =============================================
   SNAPSHOT PRO WEBSITE — Main JS
   Typing effect, counters, carousel, FAQ,
   theme toggle, navbar, vitals animation
   ============================================= */

(function () {
    'use strict';

    // ---- NAVBAR SCROLL STATE ----
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('navHamburger');
    const mobileNav = document.getElementById('mobileNav');

    function handleNavScroll() {
        if (window.scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleNavScroll, { passive: true });

    // Mobile nav toggle
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            mobileNav.classList.toggle('open');
        });
        mobileNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                mobileNav.classList.remove('open');
            });
        });
    }

    // ---- THEME TOGGLE ----
    const themeToggle = document.getElementById('themeToggle');
    const html = document.documentElement;

    function setTheme(theme) {
        html.setAttribute('data-theme', theme);
        localStorage.setItem('sp-theme', theme);
    }

    // Load saved theme
    const savedTheme = localStorage.getItem('sp-theme');
    if (savedTheme) {
        setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
        setTheme('light');
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = html.getAttribute('data-theme') || 'dark';
            setTheme(current === 'dark' ? 'light' : 'dark');
        });
    }

    // ---- TYPING EFFECT ----
    const typingEl = document.getElementById('typingText');
    const words = ['Reimagined.', 'Perfected.', 'Elevated.', 'Redefined.', 'Unleashed.'];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeTimeout;

    function typeLoop() {
        if (!typingEl) return;

        const currentWord = words[wordIndex];
        const speed = isDeleting ? 40 : 80;

        if (!isDeleting) {
            typingEl.textContent = currentWord.slice(0, charIndex + 1);
            charIndex++;

            if (charIndex === currentWord.length) {
                // Pause at full word
                typeTimeout = setTimeout(() => {
                    isDeleting = true;
                    typeLoop();
                }, 2500);
                return;
            }
        } else {
            typingEl.textContent = currentWord.slice(0, charIndex - 1);
            charIndex--;

            if (charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
            }
        }

        typeTimeout = setTimeout(typeLoop, speed);
    }

    // Start typing after a short delay
    setTimeout(typeLoop, 1200);

    // ---- COUNTER ANIMATION ----
    const counters = document.querySelectorAll('[data-count-to]');

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(el => counterObserver.observe(el));

    function animateCounter(el) {
        const target = parseInt(el.dataset.countTo, 10);
        const suffix = el.dataset.countSuffix || '';
        const prefix = el.dataset.countPrefix || '';
        const duration = 1800;
        const start = performance.now();

        function tick(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4); // ease-out quart
            const current = Math.round(target * eased);

            el.textContent = prefix + current + suffix;

            if (progress < 1) {
                requestAnimationFrame(tick);
            }
        }

        requestAnimationFrame(tick);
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
                    Object.entries(vitalTargets).forEach(([id, config]) => {
                        const el = document.getElementById(id);
                        if (!el) return;
                        const duration = 1500;
                        const start = performance.now();
                        function tick(now) {
                            const elapsed = now - start;
                            const progress = Math.min(elapsed / duration, 1);
                            const eased = 1 - Math.pow(1 - progress, 3);
                            el.textContent = (config.value * eased).toFixed(config.decimals) + config.suffix;
                            if (progress < 1) requestAnimationFrame(tick);
                        }
                        requestAnimationFrame(tick);
                    });
                    vitalsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        vitalsObserver.observe(vitalsSection);
    }

    // ---- TERMINAL LINE ANIMATION ----
    const terminalBody = document.getElementById('terminalBody');

    if (terminalBody) {
        const termObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const lines = terminalBody.querySelectorAll('.terminal-line');
                    lines.forEach((line, i) => {
                        const delay = parseInt(line.dataset.termDelay || '0', 10) + i * 120;
                        setTimeout(() => line.classList.add('visible'), delay);
                    });
                    termObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        termObserver.observe(terminalBody);
    }

    // ---- TESTIMONIALS CAROUSEL ----
    const track = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('carouselPrev');
    const nextBtn = document.getElementById('carouselNext');
    const dotsContainer = document.getElementById('carouselDots');

    if (track && prevBtn && nextBtn && dotsContainer) {
        const cards = track.querySelectorAll('.testimonial-card');
        let currentSlide = 0;
        let cardWidth = 0;
        let visibleCards = 1;
        let maxSlide = 0;
        let autoPlayTimer;

        function calculateDimensions() {
            const containerWidth = track.parentElement.offsetWidth;
            const gap = 24;

            if (window.innerWidth >= 1024) {
                visibleCards = 3;
            } else if (window.innerWidth >= 640) {
                visibleCards = 2;
            } else {
                visibleCards = 1;
            }

            cardWidth = (containerWidth - gap * (visibleCards - 1)) / visibleCards;
            cards.forEach(card => {
                card.style.minWidth = cardWidth + 'px';
                card.style.maxWidth = cardWidth + 'px';
            });

            maxSlide = Math.max(0, cards.length - visibleCards);

            // Rebuild dots
            dotsContainer.innerHTML = '';
            for (let i = 0; i <= maxSlide; i++) {
                const dot = document.createElement('button');
                dot.className = 'carousel-dot' + (i === currentSlide ? ' active' : '');
                dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
                dot.addEventListener('click', () => goToSlide(i));
                dotsContainer.appendChild(dot);
            }
        }

        function goToSlide(index) {
            currentSlide = Math.max(0, Math.min(index, maxSlide));
            const gap = 24;
            const offset = currentSlide * (cardWidth + gap);
            track.style.transform = `translateX(-${offset}px)`;

            // Update dots
            dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, i) => {
                dot.classList.toggle('active', i === currentSlide);
            });

            resetAutoPlay();
        }

        prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
        nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

        function resetAutoPlay() {
            clearInterval(autoPlayTimer);
            autoPlayTimer = setInterval(() => {
                goToSlide(currentSlide >= maxSlide ? 0 : currentSlide + 1);
            }, 5000);
        }

        // Touch/swipe support
        let touchStartX = 0;
        let touchEndX = 0;

        track.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        track.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) goToSlide(currentSlide + 1);
                else goToSlide(currentSlide - 1);
            }
        }, { passive: true });

        calculateDimensions();
        resetAutoPlay();

        // Recalculate on resize
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                calculateDimensions();
                goToSlide(Math.min(currentSlide, maxSlide));
            }, 200);
        });
    }

    // ---- FAQ ACCORDION ----
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const summary = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        if (!summary || !answer) return;

        // Set initial max-height to 0
        answer.style.maxHeight = '0px';

        item.addEventListener('toggle', () => {
            if (item.open) {
                answer.style.maxHeight = answer.scrollHeight + 'px';
            } else {
                answer.style.maxHeight = '0px';
            }
        });

        // Prevent default and handle manually for animation
        summary.addEventListener('click', (e) => {
            e.preventDefault();

            if (item.open) {
                answer.style.maxHeight = '0px';
                setTimeout(() => {
                    item.open = false;
                }, 300);
            } else {
                // Close all others
                faqItems.forEach(other => {
                    if (other !== item && other.open) {
                        const otherAnswer = other.querySelector('.faq-answer');
                        if (otherAnswer) otherAnswer.style.maxHeight = '0px';
                        setTimeout(() => { other.open = false; }, 300);
                    }
                });

                item.open = true;
                // RAF to ensure the element is in the DOM before measuring
                requestAnimationFrame(() => {
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                });
            }
        });
    });

    // ---- SMOOTH SCROLL ----
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                e.preventDefault();
                const offset = navbar ? navbar.offsetHeight : 0;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // ---- NAV ACTIVE STATE ----
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === '#' + id);
                });
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '-80px 0px -50% 0px'
    });

    sections.forEach(section => sectionObserver.observe(section));

    // ---- HERO MOCKUP TOOL CYCLING ----
    const mockTools = document.querySelectorAll('.mockup-tool[data-tool-mock]');
    const mockAnnotations = document.querySelectorAll('.mockup-annotation[data-mock-ann]');
    let mockToolIndex = 0;

    function cycleMockTool() {
        const tools = Array.from(mockTools);
        if (tools.length === 0) return;

        // Deactivate all
        tools.forEach(t => t.classList.remove('active'));
        mockAnnotations.forEach(a => a.style.opacity = '0.1');

        // Activate current
        const current = tools[mockToolIndex];
        current.classList.add('active');
        const toolName = current.dataset.toolMock;

        // Show matching annotation
        mockAnnotations.forEach(a => {
            if (a.dataset.mockAnn === toolName) {
                a.style.opacity = '1';
            }
        });

        mockToolIndex = (mockToolIndex + 1) % tools.length;
    }

    // Cycle every 2.5s
    setInterval(cycleMockTool, 2500);

})();
