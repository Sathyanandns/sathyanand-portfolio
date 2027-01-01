import { lazy, Suspense, useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Footer from './components/Footer';
import { ArrowUp } from 'lucide-react';

const CommandPalette = lazy(() => import('./components/CommandPalette'));

// Performance: Lazy-load below-the-fold sections
const Skills = lazy(() => import('./components/Skills'));
const Projects = lazy(() => import('./components/Projects'));
const Education = lazy(() => import('./components/Education'));
const TeamQualities = lazy(() => import('./components/TeamQualities'));
const Resume = lazy(() => import('./components/Resume'));
const Contact = lazy(() => import('./components/Contact'));

function SectionFallback() {
  return (
    <div className="section-loading-skeleton" aria-hidden="true">
      <div className="skeleton-line" />
      <div className="skeleton-box" />
    </div>
  );
}

export default function App() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  // Title of the project whose details are open (set from the hero, palette or project cards)
  const [openProjectTitle, setOpenProjectTitle] = useState<string | null>(null);
  const closeProject = useCallback(() => setOpenProjectTitle(null), []);

  // Dark/Light Theme state with storage crash safety
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') return saved;
      } catch {}
      try {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      } catch {
        return 'light';
      }
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setShowBackToTop(window.scrollY > 400);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      <main id="main-content">
        <Hero onOpenProject={setOpenProjectTitle} />
        <About />

        <Suspense fallback={<SectionFallback />}>
          <Skills selectedSkill={selectedSkill} onSelectSkill={setSelectedSkill} />
        </Suspense>

        <Suspense fallback={<SectionFallback />}>
          <Projects
            selectedSkill={selectedSkill}
            onClearSkill={() => setSelectedSkill(null)}
            openProjectTitle={openProjectTitle}
            onOpenProject={setOpenProjectTitle}
            onCloseProject={closeProject}
          />
        </Suspense>

        <Suspense fallback={<SectionFallback />}>
          <Education />
        </Suspense>

        <Suspense fallback={<SectionFallback />}>
          <TeamQualities />
        </Suspense>

        <Suspense fallback={<SectionFallback />}>
          <Resume />
        </Suspense>

        <Suspense fallback={<SectionFallback />}>
          <Contact />
        </Suspense>
      </main>

      <Footer />

      {paletteOpen && (
        <Suspense fallback={null}>
          <CommandPalette
            onClose={() => setPaletteOpen(false)}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenProject={setOpenProjectTitle}
          />
        </Suspense>
      )}

      <button
        type="button"
        className={`back-to-top-btn ${showBackToTop ? 'visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Back to top of page"
        title="Back to top"
      >
        <ArrowUp size={20} />
      </button>
    </>
  );
}
