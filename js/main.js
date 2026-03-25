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

    // ---- SCROLL-REACTIVE VITALS ----
    // Vitals change continuously as user scrolls through the dev section
    const vitalsSection = document.getElementById('devtools');
    const vitalRanges = {
        vitalLCP: { min: 0.6, max: 4.8, suffix: 's', decimals: 1, goodMax: 2.5, warnMax: 4 },
        vitalFID: { min: 8, max: 380, suffix: 'ms', decimals: 0, goodMax: 100, warnMax: 300 },
        vitalCLS: { min: 0.01, max: 0.38, suffix: '', decimals: 2, goodMax: 0.1, warnMax: 0.25 },
        vitalRAM: { min: 6, max: 128, suffix: ' MB', decimals: 0, goodMax: 50, warnMax: 90 }
    };
    // Seeded pseudo-random so each scroll position maps to consistent values
    function seededRand(seed) {
        let x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    }
    let lastVitalScroll = -1;

    function updateVitalsOnScroll() {
        if (!vitalsSection) return;
        const rect = vitalsSection.getBoundingClientRect();
        const sectionProgress = 1 - (rect.top / window.innerHeight);
        if (sectionProgress < 0.2 || sectionProgress > 1.8) return;

        // Quantize to steps so it doesn't change every pixel
        const step = Math.floor(sectionProgress * 12);
        if (step === lastVitalScroll) return;
        lastVitalScroll = step;

        Object.entries(vitalRanges).forEach(([id, r], idx) => {
            const el = document.getElementById(id);
            if (!el) return;
            const rand = seededRand(step * 7 + idx * 13);
            const newVal = r.min + rand * (r.max - r.min);

            let statusClass = 'good';
            if (newVal > r.warnMax) statusClass = 'poor';
            else if (newVal > r.goodMax) statusClass = 'warn';
            el.className = 'vital-value ' + statusClass;

            // Animate to new value
            const startVal = parseFloat(el.textContent) || 0;
            const start = performance.now();
            function tick(now) {
                const p = Math.min((now - start) / 500, 1);
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = (startVal + (newVal - startVal) * eased).toFixed(r.decimals) + r.suffix;
                if (p < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);

            // Update ring if present
            const ring = el.closest('.vital')?.querySelector('.vital-ring-fill');
            if (ring) {
                const colors = { good: 'var(--success)', warn: 'var(--warning)', poor: 'var(--error)' };
                ring.style.stroke = colors[statusClass];
                const pct = Math.max(0, 1 - (newVal - r.min) / (r.max - r.min));
                ring.style.transition = 'stroke-dashoffset 0.5s ease';
                ring.style.strokeDashoffset = 97.4 * (1 - pct);
            }
        });
    }

    window.addEventListener('scroll', updateVitalsOnScroll, { passive: true });

    // ---- TERMINAL TYPING ON SCROLL (bidirectional) ----
    const terminalBody = document.getElementById('terminalBody');

    if (terminalBody) {
        const termLines = terminalBody.querySelectorAll('.terminal-line');
        // Store full text for each line
        const lineTexts = [];
        termLines.forEach(line => {
            const textEl = line.querySelector('.line-text');
            if (textEl) {
                lineTexts.push({ el: textEl, full: textEl.textContent, shown: false });
                textEl.textContent = '';
                line.style.opacity = '0';
                line.style.transform = 'translateX(-10px)';
            }
        });

        let lastTermStep = -1;

        function updateTerminalOnScroll() {
            const rect = terminalBody.getBoundingClientRect();
            const progress = 1 - (rect.top / window.innerHeight);
            // Map progress 0.15-0.75 to 0-1 (wider range = finishes sooner)
            const normalized = Math.max(0, Math.min(1, (progress - 0.15) / 0.6));

            // How many lines should be fully visible
            const totalLines = lineTexts.length;
            const linesProgress = normalized * totalLines;

            lineTexts.forEach((item, i) => {
                const lineEl = termLines[i];
                if (linesProgress <= i) {
                    // Not reached yet — hide
                    lineEl.style.opacity = '0';
                    lineEl.style.transform = 'translateX(-10px)';
                    item.el.textContent = '';
                    item.shown = false;
                } else if (linesProgress >= i + 1) {
                    // Fully visible
                    if (!item.shown) {
                        lineEl.style.transition = 'opacity 0.3s, transform 0.3s';
                        lineEl.style.opacity = '1';
                        lineEl.style.transform = 'translateX(0)';
                        item.el.textContent = item.full;
                        item.shown = true;
                    }
                } else {
                    // Partially typing
                    const charProgress = linesProgress - i;
                    const charsToShow = Math.floor(charProgress * item.full.length);
                    lineEl.style.opacity = '1';
                    lineEl.style.transform = 'translateX(0)';
                    item.el.textContent = item.full.slice(0, charsToShow);
                    item.shown = false;
                }
            });
        }

        window.addEventListener('scroll', updateTerminalOnScroll, { passive: true });
        updateTerminalOnScroll();
    }

    // ---- FORCE DARK THEME TOGGLE (dev section) ----
    const forceDarkToggle = document.getElementById('forceDarkToggle');
    if (forceDarkToggle) {
        forceDarkToggle.addEventListener('click', () => {
            const isOn = forceDarkToggle.classList.contains('on');
            if (isOn) {
                // Turning off dark = switch to light
                setTheme('light');
            } else {
                // Turning on dark
                setTheme('dark');
            }
            // The toggle visual is handled by the generic toggle handler in interactions.js
        });
    }

    // ---- INTERACTIVE VITALS — click to randomize, refresh button ----
    function randomizeVitals() {
        const ranges = {
            vitalLCP: { min: 0.8, max: 4.5, suffix: 's', decimals: 1, goodMax: 2.5, warnMax: 4 },
            vitalFID: { min: 10, max: 350, suffix: 'ms', decimals: 0, goodMax: 100, warnMax: 300 },
            vitalCLS: { min: 0.01, max: 0.35, suffix: '', decimals: 2, goodMax: 0.1, warnMax: 0.25 },
            vitalRAM: { min: 8, max: 120, suffix: ' MB', decimals: 0, goodMax: 50, warnMax: 90 }
        };

        Object.entries(ranges).forEach(([id, r]) => {
            const el = document.getElementById(id);
            if (!el) return;

            const newVal = r.min + Math.random() * (r.max - r.min);
            const duration = 800;
            const startVal = parseFloat(el.textContent) || 0;
            const start = performance.now();

            // Update ring color
            const ring = el.closest('.vital')?.querySelector('.vital-ring-fill');
            let statusClass = 'good';
            if (newVal > r.warnMax) statusClass = 'poor';
            else if (newVal > r.goodMax) statusClass = 'warn';

            el.className = 'vital-value ' + statusClass;

            if (ring) {
                const colors = { good: 'var(--success)', warn: 'var(--warning)', poor: 'var(--error)' };
                ring.style.stroke = colors[statusClass];
                // Update ring fill
                const pct = id === 'vitalRAM'
                    ? Math.max(0, 1 - newVal / 150)
                    : Math.max(0, 1 - (newVal - r.min) / (r.max - r.min));
                const circumference = 97.4;
                ring.style.transition = 'stroke-dashoffset 0.8s ease';
                ring.style.strokeDashoffset = circumference * (1 - pct);
            }

            function tick(now) {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = startVal + (newVal - startVal) * eased;
                el.textContent = current.toFixed(r.decimals) + r.suffix;
                if (progress < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
        });
    }

    // Refresh button
    const vitalsRefreshBtn = document.getElementById('vitalsRefresh');
    if (vitalsRefreshBtn) {
        vitalsRefreshBtn.addEventListener('click', () => {
            vitalsRefreshBtn.classList.add('spinning');
            setTimeout(() => vitalsRefreshBtn.classList.remove('spinning'), 600);
            randomizeVitals();
        });
    }

    // Click individual vital to randomize just that one
    document.querySelectorAll('.vital').forEach(vital => {
        vital.addEventListener('click', () => {
            const valEl = vital.querySelector('.vital-value');
            if (valEl && vitalsRefreshBtn) {
                randomizeVitals(); // randomize all on any click for simplicity
            }
        });
    });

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
