import { useState, useEffect } from 'react';
import { Sun, Moon, Search } from 'lucide-react';
import { siteConfig, assetUrl } from '../data/site';

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Education', href: '#education' },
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

  // IntersectionObserver for active section highlighting + bottom-of-page fallback
  useEffect(() => {
    const sectionIds = navLinks.map((l) => l.href.slice(1));
    const elements: HTMLElement[] = [];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: '-25% 0px -65% 0px',
        threshold: [0, 0.2],
      }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
        elements.push(el);
      }
    });

    return () => {
      elements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  // Passive scroll listener for navbar background, progress bar & bottom highlight
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 20);

          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          if (docHeight > 0) {
            const current = (window.scrollY / docHeight) * 100;
            setScrollProgress(Math.min(100, Math.max(0, current)));
            if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) {
              setActiveSection('contact');
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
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
