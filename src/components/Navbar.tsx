import { useState, useEffect } from 'react';
import { Sun, Moon, Search } from 'lucide-react';
import { siteConfig, assetUrl } from '../data/site';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#education' },
  { label: 'Contact', href: '#contact' },
];

interface Props {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenCommandPalette: () => void;
}

export default function Navbar({ theme, onToggleTheme, onOpenCommandPalette }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [scrollProgress, setScrollProgress] = useState(0);

  // Track visible section reliably even as lazy-loaded sections (Skills, Projects, Education, Contact) mount dynamically
  useEffect(() => {
    const sectionIds = navLinks.map((l) => l.href.slice(1));
    const observed = new Set<Element>();
    let intersectionRatios = new Map<string, number>();

    const updateActiveFromViewport = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight > window.innerHeight && scrollBottom >= docHeight - 40) {
        setActiveSection('contact');
        return;
      }

      // Prefer section overlapping top reading anchor (~28% down the viewport)
      const anchorY = window.innerHeight * 0.28;
      let matchedId: string | null = null;
      let bestScore = -Infinity;

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY && rect.bottom >= anchorY) {
          matchedId = id;
          break;
        }
        const ratio = intersectionRatios.get(id) ?? 0;
        const distPenalty = Math.abs(rect.top - anchorY) * 0.001;
        const score = ratio - distPenalty;
        if (score > bestScore && rect.bottom > 64 && rect.top < window.innerHeight) {
          bestScore = score;
          matchedId = id;
        }
      }

      if (matchedId) {
        setActiveSection(matchedId);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          intersectionRatios.set(entry.target.id, entry.intersectionRatio);
        }
        updateActiveFromViewport();
      },
      {
        rootMargin: '-64px 0px -20% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75],
      }
    );

    const attachSections = () => {
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && !observed.has(el)) {
          observer.observe(el);
          observed.add(el);
        }
      }
    };

    attachSections();

    // Watch main content for lazy-loaded Suspense sections mounting into DOM
    const mainEl = document.getElementById('main-content') || document.body;
    const mutationObserver = new MutationObserver(() => {
      attachSections();
      updateActiveFromViewport();
    });
    mutationObserver.observe(mainEl, { childList: true, subtree: true });

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 20);
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          if (docHeight > 0) {
            const current = (window.scrollY / docHeight) * 100;
            setScrollProgress(Math.min(100, Math.max(0, current)));
          }
          updateActiveFromViewport();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavClick = () => setMobileOpen(false);

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} aria-label="Main navigation">
        {/* Thin Scroll Progress Bar */}
        <div
          className="scroll-progress-line"
          style={{ width: `${scrollProgress}%` }}
          aria-hidden="true"
        />

        <div className="navbar-inner">
          <a href="#home" className="navbar-logo" aria-label="Sathyanand - Home">
            <span className="logo-text">{siteConfig.firstName}</span>
            <span className="logo-dot" />
          </a>

          <div className="navbar-links">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={activeSection === link.href.slice(1) ? 'active' : ''}
              >
                {link.label}
              </a>
            ))}

            <a
              href={assetUrl(siteConfig.resumeFile)}
              download
              className="navbar-resume-btn"
            >
              Resume
            </a>

            <button
              type="button"
              className="cmd-trigger-btn"
              onClick={onOpenCommandPalette}
              aria-label="Open command palette (Ctrl+K)"
              title="Command palette (Ctrl+K)"
            >
              <Search size={14} aria-hidden="true" />
              <kbd>Ctrl K</kbd>
            </button>

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>

          <div className="navbar-mobile-actions">
            <button
              type="button"
              className="theme-toggle-btn mobile-cmd-btn"
              onClick={onOpenCommandPalette}
              aria-label="Open command palette"
              title="Quick Search (Ctrl+K)"
            >
              <Search size={17} />
            </button>

            <button
              type="button"
              className="theme-toggle-btn mobile-theme-btn"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <button
              type="button"
              className={`hamburger ${mobileOpen ? 'open' : ''}`}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div
        className={`mobile-menu ${mobileOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={handleNavClick}
            className={activeSection === link.href.slice(1) ? 'active' : ''}
          >
            {link.label}
          </a>
        ))}
        <a
          href={assetUrl(siteConfig.resumeFile)}
          download
          className="btn btn-primary"
          onClick={handleNavClick}
        >
          Download Resume
        </a>
      </div>
    </>
  );
}
