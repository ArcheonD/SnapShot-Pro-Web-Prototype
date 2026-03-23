# Snapshot Pro — Website

The official marketing website for [Snapshot Pro](https://www.doubtlet.com/), a premium Chrome extension for screenshots and annotation.

## Design

Modern dark glassmorphism design with:
- **Ambient orbs** — animated gradient backgrounds with mouse-based parallax
- **Glass cards** — frosted glass UI with backdrop blur and micro-interactions
- **Scroll reveals** — staggered IntersectionObserver-based animations
- **3D card tilts** — perspective transforms on hover
- **Cursor glow** — spotlight following mouse over interactive elements
- **Responsive layout** — mobile-first, tested down to 320px

## Features

### Sections
1. **Navbar** — Fixed scroll-aware navigation with mobile hamburger
2. **Hero** — Large headline, CTA buttons, trust badges, 3D mockup animation
3. **Capture Modes** — 7 capture options in grid layout with descriptions
4. **Editor Showcase** — Interactive tool selector with live annotation preview
5. **Developer Tools** — 8 diagnostic panels, terminal mock, environment toggles, Web Vitals
6. **Export & Cloud** — Format options, cloud upload services (Google Drive, OneDrive, GitHub)
7. **Privacy** — Security-first messaging with 4 key features
8. **Delight** — Easter eggs: procedural audio, confetti, achievements
9. **Keyboard Shortcuts** — 3 categories of shortcuts
10. **Download CTA** — Final conversion point with Chrome & Edge buttons
11. **Footer** — Links, credits, legal

### Interactions
- **Scroll reveals** — Elements fade in and slide up as they enter viewport (staggered by sibling index)
- **Vitals count-up** — Animated number transitions for LCP, FID, CLS, RAM
- **Editor tool switching** — Click tool buttons to show/hide relevant annotations
- **Terminal animation** — Lines appear one-by-one with stagger
- **Nav active state** — Link highlights based on current section
- **Mobile navigation** — Hamburger toggle that closes on link click
- **Orb parallax** — Smooth lerp following mouse position
- **3D card tilts** — Subtle rotation based on mouse position (5° max)
- **Cursor glow** — Spotlight that appears on hover over glass cards

## Tech Stack

- **HTML** — Semantic markup with ARIA labels
- **CSS** — 1500+ lines of custom styling (no framework)
  - CSS custom properties for design tokens
  - CSS Grid & Flexbox layouts
  - Smooth transitions and animations
  - `prefers-reduced-motion` support
- **JavaScript** — Vanilla ES6+, no dependencies
  - IntersectionObserver for scroll reveals
  - RequestAnimationFrame for animations
  - Easing functions for smooth motion

## Getting Started

### Development

1. Open `index.html` in your browser
2. Edit HTML, CSS, or JS files as needed
3. Browser will auto-reload on save (if using Live Server extension in VS Code)

### No Build Step Required

This is a static site with zero build dependencies. Serve it directly:

```bash
# Python 3
python -m http.server 8000

# Node (http-server)
npx http-server

# Or just open index.html in browser
```

## Project Structure

```
SnapshotProWeb/
├── index.html           # Main page (complete single-file)
├── css/
│   └── style.css        # All styles (design system, layout, animations)
├── js/
│   ├── main.js          # Core functionality (scroll reveals, parallax, vitals)
│   └── interactions.js   # Event handlers (tilts, glow, tool switching)
├── .gitignore
├── README.md
└── assets/              # (future) images, icons, mockups
```

## Design System

### Colors (CSS Variables)
- **Backgrounds**: `--bg-deep`, `--bg-primary`, `--bg-secondary`, `--bg-tertiary`
- **Glass**: `--glass-bg` (rgba with blur), `--glass-border`, `--glass-shadow`
- **Text**: `--text-primary`, `--text-secondary`, `--text-muted`
- **Accents**: `--accent-primary`, `--accent-secondary`, `--accent-gradient`
- **Feature Colors**: `--color-stroke`, `--color-fill`, `--color-shape`, `--color-typography`, `--color-transform`, `--color-actions`, `--color-layers`, `--color-capture`, `--color-dev`
- **Status**: `--success`, `--warning`, `--error`

### Typography
- **Heading**: `Inter` 700
- **Body**: `Inter` 400–600
- **Mono**: `JetBrains Mono` (for code, stats)
- **Sizing**: Clamp values for fluid scaling

### Spacing
- **Section padding**: 4–8rem vertical, responsive horizontal
- **Card padding**: 24px
- **Gaps**: 24px (grid), 8–20px (flexible)
- **Border radius**: 16px (cards), 8–12px (buttons/inputs), 100px (pills)

### Motion
- **Easing**: Cubic-bezier curves for natural motion
  - `--ease-out-expo`: Fast, snappy reveals
  - `--ease-out-back`: Bouncy card appears
  - `--ease-spring`: Springy animations
  - `--ease-smooth`: Gentle, steady
- **Durations**: 150ms (fast), 300ms (normal), 500ms (slow), 600ms (enter)

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

Requires support for:
- CSS Grid, Flexbox
- CSS Custom Properties
- IntersectionObserver
- Backdrop-filter (gracefully degrades)
- Fetch API

## Performance

- **No external fonts loaded** — uses system fonts fallback, or Google Fonts if added
- **No images** — all visuals are CSS and SVG
- **No JavaScript libraries** — vanilla ES6+
- **Lazy loading** — IntersectionObserver defers animation initialization
- **Reduced motion** — respects `prefers-reduced-motion` preference
- **Optimized animations** — uses GPU-accelerated properties (transform, opacity)

## Accessibility

- Semantic HTML5 markup
- ARIA labels for interactive elements
- Keyboard navigation support
- Skip-to-content link
- Color contrast ratios meet WCAG AA
- Focus indicators on all interactive elements
- Mobile-friendly touch targets (min 44x44px)

## Future Enhancements

- [ ] Add image mockups/screenshots
- [ ] Video walkthrough section
- [ ] Blog/changelog integration
- [ ] User testimonials carousel
- [ ] Interactive feature comparison
- [ ] Localization (i18n)
- [ ] Light theme variant
- [ ] PWA capabilities (service worker, manifest)

## Credits

**Design & Development**: BornArtless & ArcheonD

**Snapshot Pro**: Available on [Chrome Web Store](https://chrome.google.com/webstore) | [Official Website](https://www.doubtlet.com/)

## License

MIT License — feel free to fork, modify, and use as a template.

---

Built with ❤️ for Snapshot Pro
