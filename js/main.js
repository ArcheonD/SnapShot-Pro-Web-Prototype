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

    // (Testimonials carousel removed)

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
    const mockAnns = document.querySelectorAll('.mockup-annotation[data-mock-ann]');
    let mockIdx = 0;

    if (mockTools.length > 0) {
        function cycleMock() {
            const tools = Array.from(mockTools);
            tools.forEach(t => t.classList.remove('active'));
            mockAnns.forEach(a => a.style.opacity = '0.1');

            const cur = tools[mockIdx];
            cur.classList.add('active');
            const name = cur.dataset.toolMock;

            mockAnns.forEach(a => {
                if (a.dataset.mockAnn === name) a.style.opacity = '1';
            });

            mockIdx = (mockIdx + 1) % tools.length;
        }
        setInterval(cycleMock, 2500);
    }

    // ---- EDITOR WINDOW TOOL AUTO-CYCLE ----
    const ewToolsAuto = document.querySelectorAll('.ew-tool[data-tool]');
    const ewAnnMap = {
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
    const allEwIds = ['annArrow', 'annRect', 'annText', 'annBlur', 'annHighlight', 'annCircle'];
    let ewAutoIdx = 0;
    let ewAutoTimer;

    function ewAutoCycle() {
        const tools = Array.from(ewToolsAuto);
        if (tools.length === 0) return;

        tools.forEach(t => t.classList.remove('active'));
        const cur = tools[ewAutoIdx];
        cur.classList.add('active');

        const tool = cur.dataset.tool;
        const vis = ewAnnMap[tool] || [];

        allEwIds.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            el.style.opacity = vis.includes(id) ? '1' : '0.08';
            el.style.transform = vis.includes(id) ? 'scale(1)' : 'scale(0.95)';
        });

        ewAutoIdx = (ewAutoIdx + 1) % tools.length;
    }

    // Start auto-cycling, pause when user clicks a tool
    if (ewToolsAuto.length > 0) {
        ewAutoTimer = setInterval(ewAutoCycle, 3000);

        ewToolsAuto.forEach(btn => {
            btn.addEventListener('click', () => {
                clearInterval(ewAutoTimer); // Stop auto-cycle on manual click
            });
        });
    }

})();
