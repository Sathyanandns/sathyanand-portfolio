import { useInView } from '../hooks/useInView';
import { projects } from '../data/projects';
import { getMatchingProjects } from '../utils/skillMatch';
import { Cloud, Brain, Database, Layers, ArrowDown, X } from 'lucide-react';

interface SkillHub {
  id: 'Cloud' | 'ML' | 'Data & Tools';
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  skills: string[];
}

const SKILL_HUBS: SkillHub[] = [
  {
    id: 'Cloud',
    label: 'Cloud',
    subtitle: 'AWS Infrastructure, Security & Linux',
    icon: <Cloud size={18} />,
    skills: [
      'AWS EC2',
      'AWS S3',
      'AWS IAM',
      'AWS SageMaker',
      'Static Website Hosting',
      'Cloud Deployment',
      'Linux (Ubuntu/CentOS)',
      'TCP/IP Fundamentals',
      'DNS Fundamentals',
    ],
  },
  {
    id: 'ML',
    label: 'ML',
    subtitle: 'Models, Classification & Local LLMs',
    icon: <Brain size={18} />,
    skills: [
      'Python',
      'Supervised Classification',
      'Scikit-learn',
      'XGBoost',
      'Random Forest',
      'SVM',
      'Basic NLP',
      'Ollama (Local LLMs)',
    ],
  },
  {
    id: 'Data & Tools',
    label: 'Data & Tools',
    subtitle: 'ETL Pipelines, APIs & Engineering Tools',
    icon: <Database size={18} />,
    skills: [
      'Pandas',
      'NumPy',
      'Feature Engineering',
      'Cloud Data Pipelines',
      'Flask',
      'REST APIs',
      'JSON-RPC / XML-RPC',
      'PostgreSQL',
      'Odoo ERP',
      'JavaScript',
      'HTML',
      'CSS',
      'React',
      'Vite',
      'Tailwind CSS',
      'Git & GitHub',
      'VS Code',
      'Excel',
    ],
  },
];

interface Props {
  selectedSkill: string | null;
  onSelectSkill: (skill: string | null) => void;
}

export default function Skills({ selectedSkill, onSelectSkill }: Props) {
  const { ref: headerRef, isInView: headerInView } = useInView();
  const { ref: mapRef, isInView: mapInView } = useInView(0.1);

  const matchedProjects = selectedSkill ? getMatchingProjects(selectedSkill, projects) : [];

  const handleToggleSkill = (skill: string) => {
    onSelectSkill(selectedSkill === skill ? null : skill);
  };

  const scrollToProjects = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="skills" className="section">
      <div className="container">
        <div
          className={`section-header animate-in ${headerInView ? 'visible' : ''}`}
          ref={headerRef}
        >
          <span className="section-label">
            <Layers size={14} /> Technical Topology
          </span>
          <h2 className="section-title">Interactive Skill Node Map</h2>
          <p className="section-subtitle">
            Grouped across Cloud, ML, and Data &amp; Tools — select any skill node to highlight matching projects below.
          </p>
        </div>

        <div
          ref={mapRef}
          className={`skill-map-shell animate-in ${mapInView ? 'visible' : ''}`}
        >
          {/* SVG Telemetry Topology Header connecting Core Engine -> Cloud / ML / Data */}
          <div className="skill-topology-bus" aria-hidden="true">
            <svg viewBox="0 0 900 72" className="skill-topology-svg">
              <path d="M 450 12 L 450 36 L 150 36 L 150 64" className="topology-trace" />
              <path d="M 450 12 L 450 64" className="topology-trace active-trace" />
              <path d="M 450 12 L 450 36 L 750 36 L 750 64" className="topology-trace" />
              <circle cx="450" cy="12" r="5" className="topology-hub-dot" />
              <circle cx="150" cy="64" r="4" className="topology-node-dot" />
              <circle cx="450" cy="64" r="4" className="topology-node-dot amber" />
              <circle cx="750" cy="64" r="4" className="topology-node-dot" />
            </svg>
          </div>

          {/* Selection Telemetry Bar */}
          <div className="skill-map-status-bar" aria-live="polite">
            {selectedSkill ? (
              <>
                <div className="skill-map-status-left">
                  <span className="status-amber-dot" aria-hidden="true" />
                  <span>
                    Highlighting <strong>{matchedProjects.length}</strong>{' '}
                    {matchedProjects.length === 1 ? 'project' : 'projects'} using{' '}
                    <strong>{selectedSkill}</strong>
                  </span>
                </div>
                <div className="skill-map-status-actions">
                  {matchedProjects.length > 0 && (
                    <button
                      type="button"
                      className="skill-map-action-btn primary"
                      onClick={scrollToProjects}
                    >
                      View Highlighted <ArrowDown size={13} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="skill-map-action-btn"
                    onClick={() => onSelectSkill(null)}
                  >
                    <X size={13} /> Clear
                  </button>
                </div>
              </>
            ) : (
              <div className="skill-map-status-left muted">
                <span className="status-cyan-dot" aria-hidden="true" />
                <span>Select any skill node below to cross-highlight projects that use it.</span>
              </div>
            )}
          </div>

          {/* 3 Interactive Clusters: Cloud / ML / Data */}
          <div className="skill-hubs-grid stagger">
            {SKILL_HUBS.map((hub, idx) => (
              <div
                key={hub.id}
                className={`skill-hub-card animate-in ${mapInView ? 'visible' : ''}`}
                style={{ transitionDelay: `${idx * 90}ms` }}
              >
                <div className="skill-hub-header">
                  <div className="skill-category-icon">{hub.icon}</div>
                  <div>
                    <h3 className="skill-category-title">{hub.label}</h3>
                    <p className="skill-hub-sub">{hub.subtitle}</p>
                  </div>
                </div>

                <div className="skill-node-cluster" role="group" aria-label={`${hub.label} skills`}>
                  {hub.skills.map((skill) => {
                    const matchCount = getMatchingProjects(skill, projects).length;
                    const isSelected = selectedSkill === skill;
                    return (
                      <button
                        key={skill}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleToggleSkill(skill)}
                        className={`skill-node-btn ${isSelected ? 'selected' : ''}`}
                      >
                        <span className="skill-node-led" aria-hidden="true" />
                        <span>{skill}</span>
                        {matchCount > 0 && (
                          <span className="skill-node-count" title={`Used in ${matchCount} project(s)`}>
                            {matchCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
