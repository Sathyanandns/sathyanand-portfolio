import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Download,
  MessageCircle,
  Terminal,
  Activity,
} from 'lucide-react';
import { siteConfig, assetUrl } from '../data/site';

interface PipelineNode {
  id: string;
  step: string;
  label: string;
  sublabel: string;
  skills: string[];
  projectTitle: string;
  projectSummary: string;
  metricBadge?: string;
}

const PIPELINE_NODES: PipelineNode[] = [
  {
    id: 'data',
    step: '01',
    label: 'Data',
    sublabel: 'Ingest & ETL',
    skills: ['Python', 'Pandas', 'NumPy', 'ETL'],
    projectTitle: 'Cloud-Based Data Processing Pipeline',
    projectSummary:
      'Automated raw data ingestion, schema validation, missing-value imputation, and transformation.',
    metricBadge: '85% Turnaround Gain',
  },
  {
    id: 's3',
    step: '02',
    label: 'S3',
    sublabel: 'Object Store',
    skills: ['AWS S3', 'AWS IAM Policies', 'JavaScript', 'Cloud Best Practices'],
    projectTitle: 'Static Website Hosting on AWS S3',
    projectSummary:
      'Configured Amazon S3 static hosting with custom 404 routing, CORS, and least-privilege bucket policies.',
  },
  {
    id: 'python-etl',
    step: '03',
    label: 'Python ETL',
    sublabel: 'Automation',
    skills: ['Python', 'REST API', 'JSON-RPC', 'Automation'],
    projectTitle: 'Odoo API Automation Task',
    projectSummary:
      'Fault-tolerant Python automation interfacing via REST and JSON-RPC with retry logic.',
    metricBadge: '99.9% Reliability',
  },
  {
    id: 'ml-model',
    step: '04',
    label: 'ML Model',
    sublabel: 'Inference Core',
    skills: ['XGBoost', 'Scikit-learn', 'Random Forest', 'SVM'],
    projectTitle: 'Phishing Website Detection System',
    projectSummary:
      'Extracts 30 URL features and classifies malicious links in real time via ensemble models.',
    metricBadge: '99.57% Accuracy',
  },
  {
    id: 'api',
    step: '05',
    label: 'API',
    sublabel: 'EC2 / Flask',
    skills: ['Flask', 'REST API', 'AWS EC2', 'AWS IAM'],
    projectTitle: 'ML Model Deployment on AWS',
    projectSummary:
      'Serves predictions via Gunicorn + Nginx reverse proxy on EC2 backed by scoped IAM roles.',
    metricBadge: '< 45ms Latency',
  },
];

const CMD_TEXT = 'whoami';
const ROLE_OUTPUT = 'Python · ML · AWS';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface HeroProps {
  onOpenProject: (title: string) => void;
}

export default function Hero({ onOpenProject }: HeroProps) {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => prefersReducedMotion());
  const [activeNodeId, setActiveNodeId] = useState<string>('ml-model');

  const [typedCmd, setTypedCmd] = useState<string>(() =>
    prefersReducedMotion() ? CMD_TEXT : ''
  );
  const [typedOutput, setTypedOutput] = useState<string>(() =>
    prefersReducedMotion() ? ROLE_OUTPUT : ''
  );
  const [typingDone, setTypingDone] = useState<boolean>(() => prefersReducedMotion());

  // Sync reduced-motion media query
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setTypedCmd(CMD_TEXT);
        setTypedOutput(ROLE_OUTPUT);
        setTypingDone(true);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Type "whoami" and role output once on mount (non-blocking)
  useEffect(() => {
    if (reducedMotion) return;

    let cancelled = false;
    let cmdIdx = 0;
    let outIdx = 0;
    let timerId: number;

    const step = () => {
      if (cancelled) return;
      if (cmdIdx < CMD_TEXT.length) {
        cmdIdx += 1;
        setTypedCmd(CMD_TEXT.slice(0, cmdIdx));
        timerId = window.setTimeout(step, 55);
        return;
      }
      if (outIdx < ROLE_OUTPUT.length) {
        outIdx += 1;
        setTypedOutput(ROLE_OUTPUT.slice(0, outIdx));
        timerId = window.setTimeout(step, 26);
        return;
      }
      setTypingDone(true);
    };

    timerId = window.setTimeout(step, 240);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [reducedMotion]);

  const activeNode =
    PIPELINE_NODES.find((node) => node.id === activeNodeId) || PIPELINE_NODES[3];

  const handleNodeKeyDown = (e: React.KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setActiveNodeId(id);
    }
  };

  // Desktop horizontal geometry (920 x 112)
  const desktopNodesX = [24, 210, 396, 582, 768];
  const nodeW = 128;
  const nodeH = 72;
  const desktopY = 20;

  // Mobile 2-row serpentine geometry (340 x 200)
  const mobilePositions = [
    { x: 10, y: 12, w: 96, h: 64 },
    { x: 122, y: 12, w: 96, h: 64 },
    { x: 234, y: 12, w: 96, h: 64 },
    { x: 50, y: 122, w: 108, h: 64 },
    { x: 184, y: 122, w: 108, h: 64 },
  ];

  const mobileLinks = [
    'M 106 44 L 122 44',
    'M 218 44 L 234 44',
    'M 282 76 L 282 99 L 104 99 L 104 122',
    'M 158 154 L 184 154',
  ];

  return (
    <section id="home" className="hero">
      {/* Control Room Background */}
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-grid" />
        <div className="hero-control-glow" />
      </div>

      <div className="hero-shell">
        <div className="hero-content">
          {/* Primary Copy: Name, Title + Date Pill, Description, Buttons */}
          <div className="hero-text hero-fade-in">
            <h1 className="hero-name">
              <span>{siteConfig.firstName}</span>
              <span className="first-name">{siteConfig.lastName}</span>
            </h1>

            <div className="hero-role-row">
              <p className="hero-title">
                <span className="title-divider" />
                {siteConfig.title}
              </p>

              <span className="hero-currently-banner">
                <span className="currently-pulse" aria-hidden="true" />
                <Activity size={13} className="currently-icon" aria-hidden="true" />
                <span>{siteConfig.pillStatus}</span>
              </span>
            </div>

            <p className="hero-description">{siteConfig.heroDescription}</p>

            <div className="hero-actions">
              <a href="#projects" className="btn btn-primary">
                View My Projects <ArrowRight size={18} />
              </a>
              <a
                href={assetUrl(siteConfig.resumeFile)}
                download
                className="btn btn-secondary"
              >
                <Download size={18} /> Download Resume
              </a>
              <a href="#contact" className="btn btn-ghost">
                <MessageCircle size={16} /> Let&apos;s Connect
              </a>
            </div>
          </div>

          {/* Media + Terminal Column (under photo on desktop; after buttons on mobile) */}
          <div className="hero-media-col hero-fade-in">
            <div className="hero-image-wrapper">
              <div className="hero-image-container hero-photo-frame">
                <span className="frame-corner tl" aria-hidden="true" />
                <span className="frame-corner tr" aria-hidden="true" />
                <span className="frame-corner bl" aria-hidden="true" />
                <span className="frame-corner br" aria-hidden="true" />

                <picture>
                  <source
                    media="(max-width: 768px)"
                    srcSet={`${assetUrl('images/sathyanand-hero-mobile-480w.webp')} 480w, ${assetUrl('images/sathyanand-hero-mobile-720w.webp')} 720w, ${assetUrl('images/sathyanand-hero-mobile-960w.webp')} 960w`}
                    sizes="(max-width: 768px) min(52vw, 220px), 290px"
                    type="image/webp"
                  />
                  <source
                    srcSet={assetUrl('images/sathyanand-hero.webp')}
                    type="image/webp"
                  />
                  <img
                    className="hero-image"
                    src={assetUrl('images/sathyanand-hero-mobile-720w.webp')}
                    alt={`${siteConfig.name} - ${siteConfig.title}`}
                    loading="eager"
                    width={380}
                    height={420}
                    fetchPriority="high"
                  />
                </picture>

                <div className="hero-frame-hud">
                  <span className="hud-status">
                    <span className="hud-amber-dot" aria-hidden="true" />
                    <span>ONLINE</span>
                  </span>
                  <span className="hud-sep" aria-hidden="true">
                    //
                  </span>
                  <span className="hud-location">COIMBATORE, IN</span>
                </div>
              </div>
            </div>

            {/* Short Non-Blocking Terminal Intro */}
            <div
              className="hero-terminal"
              aria-label={`Terminal greeting: whoami, ${ROLE_OUTPUT}`}
            >
              <div className="hero-terminal-bar" aria-hidden="true">
                <div className="terminal-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="terminal-session">ctrl://cloud-node-01</span>
                <span className="terminal-live-tag">
                  <span className="terminal-live-dot" />
                  LIVE
                </span>
              </div>
              <div className="hero-terminal-body">
                <div className="terminal-line">
                  <span className="terminal-prompt">$</span>
                  <span className="terminal-cmd">{typedCmd}</span>
                  {!typingDone && typedOutput.length === 0 && (
                    <span className="terminal-cursor" aria-hidden="true" />
                  )}
                </div>
                <div className="terminal-output">
                  <span className="terminal-output-arrow" aria-hidden="true">
                    &gt;
                  </span>
                  <span>
                    {typedOutput}
                    {(!typingDone && typedCmd.length === CMD_TEXT.length) || typingDone ? (
                      <span
                        className={`terminal-cursor ${typingDone ? 'idle' : ''}`}
                        style={{ marginLeft: '6px' }}
                        aria-hidden="true"
                      />
                    ) : null}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Showpiece: Interactive Animated SVG Pipeline */}
        <div
          className="hero-pipeline-panel hero-fade-in"
          aria-label="How I build: data to API"
        >
          <div className="pipeline-panel-header">
            <div className="pipeline-panel-title-wrap">
              <span className="pipeline-live-dot" aria-hidden="true" />
              <Terminal size={14} className="pipeline-header-icon" aria-hidden="true" />
              <span className="pipeline-panel-title">How I build: data to API</span>
            </div>
            <div className="pipeline-panel-hint">
              Hover or tap a node to inspect skill &amp; project
            </div>
          </div>

          {/* Desktop Horizontal SVG Pipeline */}
          <svg
            className="hero-pipeline-svg hero-pipeline-svg-desktop"
            viewBox="0 0 920 112"
            role="group"
            aria-label="Cloud pipeline diagram from Data to API"
          >
            <defs>
              <filter id="packetGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {[0, 1, 2, 3].map((i) => {
              const x1 = desktopNodesX[i] + nodeW;
              const x2 = desktopNodesX[i + 1];
              const y = desktopY + nodeH / 2;
              const pathD = `M ${x1} ${y} L ${x2} ${y}`;
              const isHighlighted =
                PIPELINE_NODES[i].id === activeNodeId ||
                PIPELINE_NODES[i + 1].id === activeNodeId;

              return (
                <g key={`link-${i}`}>
                  <path
                    d={pathD}
                    className={`pipeline-connector-base ${isHighlighted ? 'active' : ''}`}
                  />
                  <path
                    d={pathD}
                    className={`pipeline-connector-flow ${isHighlighted ? 'active' : ''}`}
                  />
                  <polygon
                    points={`${x2 - 2},${y} ${x2 - 9},${y - 4} ${x2 - 9},${y + 4}`}
                    className={`pipeline-arrow-head ${isHighlighted ? 'active' : ''}`}
                  />
                  {!reducedMotion && (
                    <circle
                      r="3.8"
                      className={`pipeline-packet ${i % 2 === 1 ? 'amber' : 'cyan'}`}
                      filter="url(#packetGlow)"
                    >
                      <animateMotion
                        dur="1.7s"
                        begin={`${i * 0.35}s`}
                        repeatCount="indefinite"
                        path={pathD}
                      />
                    </circle>
                  )}
                </g>
              );
            })}

            {PIPELINE_NODES.map((node, i) => {
              const x = desktopNodesX[i];
              const y = desktopY;
              const isActive = node.id === activeNodeId;

              return (
                <g
                  key={node.id}
                  className={`pipeline-node-group ${isActive ? 'active' : ''}`}
                  transform={`translate(${x}, ${y})`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isActive}
                  aria-label={`${node.label} stage: ${node.skills.join(', ')}. Related project: ${node.projectTitle}`}
                  onMouseEnter={() => setActiveNodeId(node.id)}
                  onFocus={() => setActiveNodeId(node.id)}
                  onClick={() => setActiveNodeId(node.id)}
                  onKeyDown={(e) => handleNodeKeyDown(e, node.id)}
                >
                  <rect
                    width={nodeW}
                    height={nodeH}
                    rx="10"
                    className="pipeline-node-box"
                  />
                  <rect
                    x="10"
                    y="10"
                    width="22"
                    height="14"
                    rx="4"
                    className="pipeline-node-step-bg"
                  />
                  <text x="21" y="20" textAnchor="middle" className="pipeline-node-step">
                    {node.step}
                  </text>
                  <circle
                    cx={nodeW - 14}
                    cy="17"
                    r="3.5"
                    className="pipeline-node-led"
                  />
                  <text x="12" y="44" className="pipeline-node-title">
                    {node.label}
                  </text>
                  <text x="12" y="60" className="pipeline-node-sub">
                    {node.sublabel}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Mobile 2-Row Serpentine SVG Pipeline */}
          <svg
            className="hero-pipeline-svg hero-pipeline-svg-mobile"
            viewBox="0 0 340 200"
            role="group"
            aria-label="Cloud pipeline diagram from Data to API"
          >
            {mobileLinks.map((pathD, i) => {
              const isHighlighted =
                PIPELINE_NODES[i].id === activeNodeId ||
                PIPELINE_NODES[i + 1].id === activeNodeId;

              return (
                <g key={`m-link-${i}`}>
                  <path
                    d={pathD}
                    className={`pipeline-connector-base ${isHighlighted ? 'active' : ''}`}
                  />
                  <path
                    d={pathD}
                    className={`pipeline-connector-flow ${isHighlighted ? 'active' : ''}`}
                  />
                  {!reducedMotion && (
                    <circle
                      r="3.5"
                      className={`pipeline-packet ${i % 2 === 1 ? 'amber' : 'cyan'}`}
                    >
                      <animateMotion
                        dur="1.9s"
                        begin={`${i * 0.4}s`}
                        repeatCount="indefinite"
                        path={pathD}
                      />
                    </circle>
                  )}
                </g>
              );
            })}

            {PIPELINE_NODES.map((node, i) => {
              const pos = mobilePositions[i];
              const isActive = node.id === activeNodeId;

              return (
                <g
                  key={`m-${node.id}`}
                  className={`pipeline-node-group ${isActive ? 'active' : ''}`}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isActive}
                  aria-label={`${node.label} stage: ${node.skills.join(', ')}. Related project: ${node.projectTitle}`}
                  onMouseEnter={() => setActiveNodeId(node.id)}
                  onFocus={() => setActiveNodeId(node.id)}
                  onClick={() => setActiveNodeId(node.id)}
                  onKeyDown={(e) => handleNodeKeyDown(e, node.id)}
                >
                  <rect
                    width={pos.w}
                    height={pos.h}
                    rx="8"
                    className="pipeline-node-box"
                  />
                  <rect
                    x="8"
                    y="8"
                    width="19"
                    height="13"
                    rx="3"
                    className="pipeline-node-step-bg"
                  />
                  <text x="17.5" y="17.5" textAnchor="middle" className="pipeline-node-step">
                    {node.step}
                  </text>
                  <circle
                    cx={pos.w - 12}
                    cy="14.5"
                    r="3"
                    className="pipeline-node-led"
                  />
                  <text x="10" y="38" className="pipeline-node-title">
                    {node.label}
                  </text>
                  <text x="10" y="53" className="pipeline-node-sub">
                    {node.sublabel}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Active Node Inspector Strip (reserved height -> zero CLS) */}
          <div className="pipeline-inspector" aria-live="polite">
            <div className="inspector-stage">
              <span className="inspector-stage-badge">
                NODE {activeNode.step} // {activeNode.label.toUpperCase()}
              </span>
              {activeNode.metricBadge && (
                <span className="inspector-metric-badge">{activeNode.metricBadge}</span>
              )}
            </div>

            <div className="inspector-details">
              <div className="inspector-row">
                <span className="inspector-label">Skills</span>
                <div className="inspector-skills">
                  {activeNode.skills.map((skill) => (
                    <span key={skill} className="inspector-skill-chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="inspector-row">
                <span className="inspector-label">Project</span>
                <div className="inspector-project-info">
                  <button
                    type="button"
                    className="inspector-project-link"
                    onClick={() => onOpenProject(activeNode.projectTitle)}
                  >
                    <strong>{activeNode.projectTitle}</strong>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                  <span className="inspector-project-summary">
                    {activeNode.projectSummary}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
