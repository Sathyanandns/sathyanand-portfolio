import { useLayoutEffect, useRef, useState } from 'react';
import { useInView } from '../hooks/useInView';
import { projects, type Project, type ProjectCategory } from '../data/projects';
import { doesProjectMatchSkill, getMatchingProjects } from '../utils/skillMatch';
import ProjectModal from './ProjectModal';
import { FolderOpen, Star, ExternalLink, X, Sparkles } from 'lucide-react';
import { GithubIcon } from './Icons';
import { assetUrl } from '../data/site';

const categories: ProjectCategory[] = ['All', 'ML', 'AWS', 'Data'];

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ProjectCardItem({
  project,
  selectedSkill,
  isSkillMatched,
  isSkillDimmed,
  onSelect,
  registerRef,
}: {
  project: Project;
  selectedSkill: string | null;
  isSkillMatched: boolean;
  isSkillDimmed: boolean;
  onSelect: (p: Project, rect: DOMRect | null) => void;
  registerRef: (id: string, el: HTMLElement | null) => void;
}) {
  const cardRef = useRef<HTMLElement | null>(null);
  const { isInView } = useInView(0.08, cardRef);

  const setRefs = (el: HTMLElement | null) => {
    cardRef.current = el;
    registerRef(project.id, el);
  };

  // Subtle 3D tilt on pointer hover (desktop mouse only, disabled under reduced motion)
  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion()) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;
    const rotateY = ((xPct - 0.5) * 6).toFixed(2);
    const rotateX = ((0.5 - yPct) * 6).toFixed(2);

    el.style.setProperty('--tilt-x', `${rotateX}deg`);
    el.style.setProperty('--tilt-y', `${rotateY}deg`);
    el.style.setProperty('--pointer-x', `${(xPct * 100).toFixed(1)}%`);
    el.style.setProperty('--pointer-y', `${(yPct * 100).toFixed(1)}%`);
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  };

  const handleActivate = () => {
    const rect = cardRef.current?.getBoundingClientRect() || null;
    onSelect(project, rect);
  };

  return (
    <article
      ref={setRefs}
      className={`project-card ${project.highlight ? 'featured' : ''} ${
        isSkillMatched ? 'skill-matched' : ''
      } ${isSkillDimmed ? 'skill-dimmed' : ''} animate-in ${isInView ? 'visible' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleActivate}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleActivate();
        }
      }}
      tabIndex={0}
      aria-label={`View details for ${project.title}`}
    >
      <div className="project-card-header">
        <span className="project-category-badge">{project.category}</span>
        <div className="project-card-badges-right">
          {isSkillMatched && selectedSkill && (
            <span className="project-skill-match-badge">
              <Sparkles size={11} aria-hidden="true" /> {selectedSkill}
            </span>
          )}
          {project.highlight && (
            <span className="project-badge">
              <Star size={12} /> Featured
            </span>
          )}
        </div>
      </div>

      {project.highlight && project.architectureImage && (
        <div className="project-card-image-wrap">
          <img
            src={assetUrl(project.architectureImage)}
            alt={project.architectureImageAlt || `${project.title} diagram`}
            loading="lazy"
            className="project-card-thumb"
            width={400}
            height={225}
          />
        </div>
      )}

      <h3 className="project-card-title">{project.title}</h3>
      <p className="project-card-description">{project.description}</p>

      {project.metric && (
        <div className="project-metric">
          <div>
            <div className="project-metric-value">{project.metric.value}</div>
            <div className="project-metric-label">{project.metric.label}</div>
          </div>
          <div className="project-metric-note">{project.metric.note}</div>
        </div>
      )}

      <div className="project-card-tech">
        {project.technologies.slice(0, 5).map((tech) => (
          <span
            key={tech}
            className={`tech-badge ${
              selectedSkill && tech.toLowerCase().includes(selectedSkill.toLowerCase())
                ? 'tech-badge-highlighted'
                : ''
            }`}
          >
            {tech}
          </span>
        ))}
        {project.technologies.length > 5 && (
          <span className="tech-badge">+{project.technologies.length - 5}</span>
        )}
      </div>

      <div className="project-card-footer">
        <button
          type="button"
          className="project-btn-details"
          onClick={(e) => {
            e.stopPropagation();
            handleActivate();
          }}
          aria-label={`View details of ${project.title}`}
        >
          View Details <ExternalLink size={14} />
        </button>

        <div className="project-links-row">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-link-icon"
              aria-label={`${project.title} GitHub repository`}
              onClick={(e) => e.stopPropagation()}
            >
              <GithubIcon size={16} /> Code
            </a>
          )}
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-link-icon"
              aria-label={`${project.title} Live Demo`}
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink size={14} /> Demo
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

interface ProjectsProps {
  selectedSkill: string | null;
  onClearSkill: () => void;
}

export default function Projects({ selectedSkill, onClearSkill }: ProjectsProps) {
  const { ref: headerRef, isInView: headerInView } = useInView();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');

  // FLIP animation refs for smooth card reordering on filter changes
  const cardElsRef = useRef<Map<string, HTMLElement>>(new Map());
  const prevBoxesRef = useRef<Map<string, DOMRect>>(new Map());

  const registerCardRef = (id: string, el: HTMLElement | null) => {
    if (el) {
      cardElsRef.current.set(id, el);
    } else {
      cardElsRef.current.delete(id);
    }
  };

  const handleCategoryChange = (cat: ProjectCategory) => {
    if (cat === activeCategory) return;
    // Snapshot bounding boxes before state update (FIRST step of FLIP)
    const boxes = new Map<string, DOMRect>();
    cardElsRef.current.forEach((el, id) => {
      boxes.set(id, el.getBoundingClientRect());
    });
    prevBoxesRef.current = boxes;
    setActiveCategory(cat);
  };

  const categoryFiltered = projects.filter(
    (p) => activeCategory === 'All' || p.category === activeCategory
  );

  // Float skill-matched projects first when a skill filter from Skills is active
  const filteredProjects = selectedSkill
    ? [...categoryFiltered].sort((a, b) => {
        const aMatch = doesProjectMatchSkill(a, selectedSkill) ? 1 : 0;
        const bMatch = doesProjectMatchSkill(b, selectedSkill) ? 1 : 0;
        return bMatch - aMatch;
      })
    : categoryFiltered;

  // LAST -> INVERT -> PLAY FLIP animation on filter or skill-sort changes
  useLayoutEffect(() => {
    if (prefersReducedMotion()) {
      prevBoxesRef.current.clear();
      return;
    }

    const prevBoxes = prevBoxesRef.current;
    if (prevBoxes.size === 0) return;

    cardElsRef.current.forEach((el, id) => {
      const prevBox = prevBoxes.get(id);
      const nextBox = el.getBoundingClientRect();

      if (prevBox) {
        const dx = prevBox.left - nextBox.left;
        const dy = prevBox.top - nextBox.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          el.animate(
            [
              { transform: `translate3d(${dx}px, ${dy}px, 0)` },
              { transform: 'translate3d(0, 0, 0)' },
            ],
            {
              duration: 320,
              easing: 'cubic-bezier(0.24, 1, 0.4, 1)',
            }
          );
        }
      } else {
        el.animate(
          [
            { opacity: 0, transform: 'translate3d(0, 14px, 0) scale(0.97)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
          ],
          {
            duration: 280,
            easing: 'cubic-bezier(0.24, 1, 0.4, 1)',
          }
        );
      }
    });

    prevBoxesRef.current.clear();
  }, [activeCategory, selectedSkill]);

  const totalMatches = selectedSkill ? getMatchingProjects(selectedSkill, projects).length : 0;

  return (
    <section id="projects" className="section">
      <div className="container">
        <div
          className={`section-header animate-in ${headerInView ? 'visible' : ''}`}
          ref={headerRef}
        >
          <span className="section-label">
            <FolderOpen size={14} /> Featured Projects
          </span>
          <h2 className="section-title">What I've Built</h2>
          <p className="section-subtitle">
            End-to-end ML systems, cloud deployments, data pipelines, and project monitoring tools.
          </p>

          <div className="project-filter-bar" role="tablist" aria-label="Project filter tabs">
            {categories.map((cat) => (
              <button
                key={cat}
                role="tab"
                aria-selected={activeCategory === cat}
                className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat}
                <span className="filter-count">
                  {cat === 'All'
                    ? projects.length
                    : projects.filter((p) => p.category === cat).length}
                </span>
              </button>
            ))}
          </div>

          {selectedSkill && (
            <div className="project-skill-filter-pill" role="status">
              <span>
                Filtered highlight: <strong>{selectedSkill}</strong> ({totalMatches}{' '}
                {totalMatches === 1 ? 'project' : 'projects'})
              </span>
              <button
                type="button"
                className="project-skill-clear-btn"
                onClick={onClearSkill}
                aria-label="Clear skill highlight"
              >
                <X size={13} /> Clear
              </button>
            </div>
          )}
        </div>

        <div className="projects-grid">
          {filteredProjects.map((project) => {
            const matched = doesProjectMatchSkill(project, selectedSkill);
            const dimmed = Boolean(selectedSkill && totalMatches > 0 && !matched);
            return (
              <ProjectCardItem
                key={project.id}
                project={project}
                selectedSkill={selectedSkill}
                isSkillMatched={matched}
                isSkillDimmed={dimmed}
                registerRef={registerCardRef}
                onSelect={(p, rect) => {
                  setOriginRect(rect);
                  setSelectedProject(p);
                }}
              />
            );
          })}
        </div>
      </div>

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          originRect={originRect}
          onClose={() => {
            setSelectedProject(null);
            setOriginRect(null);
          }}
        />
      )}
    </section>
  );
}
