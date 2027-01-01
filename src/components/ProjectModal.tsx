import { useEffect, useMemo, useRef } from 'react';
import {
  X,
  ArrowRight,
  ExternalLink,
  Network,
  CircleAlert,
  Lightbulb,
  Workflow,
  Boxes,
  ChartColumn,
  ListChecks,
  Wrench,
  Target,
} from 'lucide-react';
import type { Project } from '../data/projects';
import { GithubIcon } from './Icons';
import ArchitectureDiagram from './ArchitectureDiagram';

interface Props {
  project: Project;
  originRect?: DOMRect | null;
  onClose: () => void;
}

export default function ProjectModal({ project, originRect, onClose }: Props) {
  const modalRef = useRef<HTMLDivElement>(null);

  const originStyle = useMemo(() => {
    if (!originRect || typeof window === 'undefined') return undefined;
    const viewportCx = window.innerWidth / 2;
    const viewportCy = window.innerHeight / 2;
    const cardCx = originRect.left + originRect.width / 2;
    const cardCy = originRect.top + originRect.height / 2;

    const dx = Math.round(cardCx - viewportCx);
    const dy = Math.round(cardCy - viewportCy);
    const targetW = Math.min(780, window.innerWidth - 48);
    const sx = Math.max(0.45, Math.min(0.92, originRect.width / targetW));

    return {
      '--modal-origin-x': `${dx}px`,
      '--modal-origin-y': `${dy}px`,
      '--modal-origin-scale': sx.toFixed(3),
    } as React.CSSProperties;
  }, [originRect]);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const closeBtn = modalRef.current?.querySelector<HTMLButtonElement>('.modal-close');
    closeBtn?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return (
    <div
      className="modal-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={`modal-content ${originRect ? 'modal-from-card' : ''}`}
        ref={modalRef}
        style={originStyle}
      >
        <div className="modal-header">
          <div>
            <span className="project-category-tag">{project.category}</span>
            <h2 id="modal-title" className="modal-title">{project.title}</h2>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {(project.githubUrl || project.demoUrl) && (
            <div className="modal-actions-bar">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary modal-btn"
                >
                  <GithubIcon size={16} /> View Code on GitHub
                </a>
              )}
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary modal-btn"
                >
                  <ExternalLink size={16} /> Live Demo / Docs
                </a>
              )}
            </div>
          )}

          {/* Self-drawing SVG System Architecture Schematic */}
          <div className="modal-section modal-image-section">
            <h3 className="modal-section-title">
              <Network size={15} aria-hidden="true" /> Architecture &amp; System Flow
            </h3>
            <ArchitectureDiagram project={project} />
          </div>

          {/* Problem */}
          <div className="modal-section">
            <h3 className="modal-section-title">
              <CircleAlert size={15} aria-hidden="true" /> Problem
            </h3>
            <p>{project.problem}</p>
          </div>

          {/* Solution */}
          <div className="modal-section">
            <h3 className="modal-section-title">
              <Lightbulb size={15} aria-hidden="true" /> Solution
            </h3>
            <p>{project.solution}</p>
          </div>

          {project.pipeline && (
            <div className="modal-section">
              <h3 className="modal-section-title">
                <Workflow size={15} aria-hidden="true" /> Pipeline
              </h3>
              <div className="modal-pipeline">
                {project.pipeline.map((step, i) => (
                  <span key={step}>
                    <span className="pipeline-step">{step}</span>
                    {i < project.pipeline!.length - 1 && (
                      <span className="pipeline-arrow"> <ArrowRight size={14} /> </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          {project.architecture && (
            <div className="modal-section">
              <h3 className="modal-section-title">
                <Boxes size={15} aria-hidden="true" /> Architecture Components
              </h3>
              <div className="modal-architecture">
                {project.architecture.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </div>
            </div>
          )}

          {project.metric && (
            <div className="modal-section">
              <h3 className="modal-section-title">
                <ChartColumn size={15} aria-hidden="true" /> Key Metric &amp; Performance Context
              </h3>
              <div className="project-metric modal-metric-expanded">
                <div>
                  <div className="project-metric-value">{project.metric.value}</div>
                  <div className="project-metric-label">{project.metric.label}</div>
                </div>
                <div className="project-metric-note">{project.metric.note}</div>

                {project.metric.dataset && (
                  <div className="metric-detail-row">
                    <strong>Dataset:</strong> {project.metric.dataset}
                  </div>
                )}
                {project.metric.split && (
                  <div className="metric-detail-row">
                    <strong>Validation Split:</strong> {project.metric.split}
                  </div>
                )}
                {project.metric.precisionRecall && (
                  <div className="metric-detail-row">
                    <strong>Precision / Recall:</strong> {project.metric.precisionRecall}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="modal-section">
            <h3 className="modal-section-title">
              <ListChecks size={15} aria-hidden="true" /> Key Features
            </h3>
            <ul className="modal-features-list">
              {project.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </div>

          <div className="modal-section">
            <h3 className="modal-section-title">
              <Wrench size={15} aria-hidden="true" /> Technologies
            </h3>
            <div className="modal-tech-list">
              {project.technologies.map((tech) => (
                <span key={tech} className="tech-badge">{tech}</span>
              ))}
            </div>
          </div>

          <div className="modal-section">
            <h3 className="modal-section-title">
              <Target size={15} aria-hidden="true" /> Result &amp; Impact
            </h3>
            <p>{project.result}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
