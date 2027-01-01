import { useLayoutEffect, useRef, useState } from 'react';
import { useInView } from '../hooks/useInView';
import { projects, type Project, type ProjectCategory } from '../data/projects';
import { doesProjectMatchSkill, doesTechTagMatchSkill, getMatchingProjects } from '../utils/skillMatch';
import ProjectModal from './ProjectModal';
import { FolderOpen, Star, ExternalLink, X, Sparkles, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { GithubIcon } from './Icons';
import { assetUrl } from '../data/site';

const categories: ProjectCategory[] = ['All', 'ML', 'AWS', 'Data'];

// Featured work first; the rest stays behind "Show more" until asked for
const orderedProjects = [...projects].sort((a, b) => Number(b.highlight) - Number(a.highlight));
const featuredCount = projects.filter((p) => p.highlight).length;

/** How many leading cards are half-width, so no row of the 3-column grid ends with a lone card. */
function wideCardCount(total: number): number {
  if (total % 3 === 0) return 0;
  return total % 3 === 2 ? 2 : Math.min(total, 4);
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ProjectCardItem({
  project,
  selectedSkill,
  isSkillMatched,
  isSkillDimmed,
  isWide,
  showImage,
  onSelect,
  registerRef,
}: {
  project: Project;
  selectedSkill: string | null;
  isSkillMatched: boolean;
  isSkillDimmed: boolean;
  isWide: boolean;
  showImage: boolean;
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
      } ${isSkillDimmed ? 'skill-dimmed' : ''} ${isWide ? 'wide' : ''} animate-in ${isInView ? 'visible' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleActivate}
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

      {showImage && project.architectureImage && (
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
              doesTechTagMatchSkill(tech, selectedSkill) ? 'tech-badge-highlighted' : ''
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
          View Details <ArrowRight size={14} aria-hidden="true" />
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
  openProjectTitle: string | null;
  onOpenProject: (title: string) => void;
  onCloseProject: () => void;
}

export default function Projects({
  selectedSkill,
  onClearSkill,
  openProjectTitle,
  onOpenProject,
  onCloseProject,
}: ProjectsProps) {
  const { ref: headerRef, isInView: headerInView } = useInView();
  const selectedProject = projects.find((p) => p.title === openProjectTitle);
  const [showAll, setShowAll] = useState(false);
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

  const categoryFiltered = orderedProjects.filter(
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

  const isDefaultView = activeCategory === 'All' && !selectedSkill;
  const visibleProjects =
    isDefaultView && !showAll ? filteredProjects.slice(0, featuredCount) : filteredProjects;
  const wideCount = wideCardCount(visibleProjects.length);

  const toggleShowAll = () => {
    if (showAll) {
      document.getElementById('projects')?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
    }
    setShowAll(!showAll);
  };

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

          <div className="project-filter-bar" role="group" aria-label="Filter projects by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={activeCategory === cat}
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

        <div className="projects-grid" id="projects-grid">
          {visibleProjects.map((project, index) => {
            const matched = doesProjectMatchSkill(project, selectedSkill);
            const dimmed = Boolean(selectedSkill && totalMatches > 0 && !matched);
            return (
              <ProjectCardItem
                key={project.id}
                project={project}
                selectedSkill={selectedSkill}
                isSkillMatched={matched}
                isSkillDimmed={dimmed}
                isWide={index < wideCount}
                showImage={isDefaultView && project.highlight}
                registerRef={registerCardRef}
                onSelect={(p, rect) => {
                  setOriginRect(rect);
                  onOpenProject(p.title);
                }}
              />
            );
          })}
        </div>

        {isDefaultView && (
          <div className="projects-more">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={toggleShowAll}
              aria-expanded={showAll}
              aria-controls="projects-grid"
            >
              {showAll ? (
                <>
                  Show fewer projects <ChevronUp size={16} aria-hidden="true" />
                </>
              ) : (
                <>
                  Show {projects.length - featuredCount} more projects{' '}
                  <ChevronDown size={16} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          originRect={originRect}
          onClose={() => {
            onCloseProject();
            setOriginRect(null);
          }}
        />
      )}
    </section>
  );
}
