import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Home,
  User,
  Layers,
  FolderOpen,
  GraduationCap,
  FileText,
  Mail,
  Download,
  Sun,
  Moon,
  ExternalLink,
  X,
  CornerDownLeft,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './Icons';
import { siteConfig, assetUrl } from '../data/site';
import { projects } from '../data/projects';

interface Props {
  onClose: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenProject: (title: string) => void;
}

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Projects' | 'Actions' | 'External';
  label: string;
  keywords: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
}

export default function CommandPalette({ onClose, theme, onToggleTheme, onOpenProject }: Props) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const commands: CommandItem[] = useMemo(() => {
    const jump = (id: string) => {
      const el = document.querySelector(id);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const triggerDownload = () => {
      const a = document.createElement('a');
      a.href = assetUrl(siteConfig.resumeFile);
      a.download = siteConfig.resumeFile;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    const openExternal = (url: string) => {
      window.open(url, '_blank', 'noopener,noreferrer');
    };

    return [
      {
        id: 'nav-home',
        group: 'Navigation',
        label: 'Jump to Home & Pipeline',
        keywords: 'home hero pipeline terminal',
        hint: '#home',
        icon: <Home size={16} />,
        run: () => jump('#home'),
      },
      {
        id: 'nav-about',
        group: 'Navigation',
        label: 'Jump to About',
        keywords: 'about bio info location',
        hint: '#about',
        icon: <User size={16} />,
        run: () => jump('#about'),
      },
      {
        id: 'nav-skills',
        group: 'Navigation',
        label: 'Jump to Skills',
        keywords: 'skills cloud ml data python aws',
        hint: '#skills',
        icon: <Layers size={16} />,
        run: () => jump('#skills'),
      },
      {
        id: 'nav-projects',
        group: 'Navigation',
        label: 'Jump to Projects',
        keywords: 'projects phishing aws pipeline odoo',
        hint: '#projects',
        icon: <FolderOpen size={16} />,
        run: () => jump('#projects'),
      },
      {
        id: 'nav-education',
        group: 'Navigation',
        label: 'Jump to Experience & Education',
        keywords: 'education experience brahmarsive goat robotics mca degree',
        hint: '#education',
        icon: <GraduationCap size={16} />,
        run: () => jump('#education'),
      },
      {
        id: 'nav-resume',
        group: 'Navigation',
        label: 'Jump to Resume Section',
        keywords: 'resume cv highlights',
        hint: '#resume',
        icon: <FileText size={16} />,
        run: () => jump('#resume'),
      },
      {
        id: 'nav-contact',
        group: 'Navigation',
        label: 'Jump to Contact',
        keywords: 'contact email form message connect',
        hint: '#contact',
        icon: <Mail size={16} />,
        run: () => jump('#contact'),
      },
      ...projects.map((project): CommandItem => ({
        id: `project-${project.id}`,
        group: 'Projects',
        label: project.title,
        keywords: project.technologies.join(' '),
        hint: project.category,
        icon: <FolderOpen size={16} />,
        run: () => onOpenProject(project.title),
      })),
      {
        id: 'action-resume',
        group: 'Actions',
        label: 'Download Resume (PDF)',
        keywords: 'download resume cv pdf',
        hint: 'PDF',
        icon: <Download size={16} />,
        run: triggerDownload,
      },
      {
        id: 'action-theme',
        group: 'Actions',
        label: `Switch to ${theme === 'light' ? 'Dark' : 'Light'} Theme`,
        keywords: 'theme dark light mode toggle appearance',
        hint: theme === 'light' ? 'Dark' : 'Light',
        icon: theme === 'light' ? <Moon size={16} /> : <Sun size={16} />,
        run: onToggleTheme,
      },
      {
        id: 'ext-github',
        group: 'External',
        label: 'Open GitHub Profile',
        keywords: 'github code repos sathyanandns',
        hint: 'github.com',
        icon: <GithubIcon size={16} />,
        run: () => openExternal(siteConfig.social.github),
      },
      {
        id: 'ext-linkedin',
        group: 'External',
        label: 'Open LinkedIn Profile',
        keywords: 'linkedin profile network connect',
        hint: 'linkedin.com',
        icon: <LinkedinIcon size={16} />,
        run: () => openExternal(siteConfig.social.linkedin),
      },
    ];
  }, [theme, onToggleTheme, onOpenProject]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.keywords.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, []);

  const execute = (item: CommandItem) => {
    onClose();
    window.setTimeout(() => item.run(), 20);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    if (filtered.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) execute(target);
    }
  };

  return (
    <div
      className="cmd-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div className="cmd-dialog" onKeyDown={handleKeyDown}>
        <div className="cmd-search-row">
          <Search size={17} className="cmd-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            placeholder="Search sections, projects, or technologies..."
            aria-label="Search commands"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
          />
          <button
            type="button"
            className="cmd-close-btn"
            onClick={onClose}
            aria-label="Close command palette"
          >
            <X size={16} />
          </button>
        </div>

        <div className="cmd-list" role="listbox" aria-label="Available commands">
          {filtered.length === 0 ? (
            <div className="cmd-empty">No commands matching &ldquo;{query}&rdquo;</div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`cmd-item ${isSelected ? 'active' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => execute(item)}
                >
                  <span className="cmd-item-left">
                    <span className="cmd-item-icon">{item.icon}</span>
                    <span className="cmd-item-label">{item.label}</span>
                  </span>
                  <span className="cmd-item-right">
                    <span className="cmd-item-group">{item.group}</span>
                    <span className="cmd-item-hint">
                      {item.group === 'External' && <ExternalLink size={11} aria-hidden="true" />}
                      {item.hint}
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="cmd-footer">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> navigate
          </span>
          <span>
            <kbd>
              <CornerDownLeft size={11} />
            </kbd>{' '}
            run
          </span>
          <span>
            <kbd>Esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}
