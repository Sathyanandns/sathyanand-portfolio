import type { Project } from '../data/projects';

interface Props {
  project: Project;
}

interface DiagramStage {
  step: string;
  title: string;
  mappedSublabel?: string;
}

function wrapLines(text: string, maxCharsPerLine = 22): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (`${current} ${word}`.length <= maxCharsPerLine) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function deriveStages(project: Project): DiagramStage[] {
  // Pipeline steps come directly from project.pipeline (no technology sublabel unless explicitly mapped)
  if (project.pipeline && project.pipeline.length > 0) {
    return project.pipeline.slice(0, 6).map((stepName, index) => ({
      step: String(index + 1).padStart(2, '0'),
      title: stepName,
    }));
  }

  // Architecture components for ml-aws-deployment map directly to known steps in project.architecture
  if (project.id === 'ml-aws-deployment') {
    return [
      { step: '01', title: 'Client Request', mappedSublabel: 'HTTPS REST API' },
      { step: '02', title: 'Nginx / Gunicorn', mappedSublabel: 'Reverse Proxy' },
      { step: '03', title: 'EC2 Compute', mappedSublabel: 'Flask ML Service' },
      { step: '04', title: 'Amazon S3', mappedSublabel: 'Model Artifacts' },
      { step: '05', title: 'IAM Role & VPC', mappedSublabel: 'Least-Privilege' },
    ];
  }

  // Other projects: wrap cleanly across summary stages from actual project data
  return [
    { step: '01', title: 'Problem Scope' },
    { step: '02', title: project.shortTitle },
    { step: '03', title: project.category === 'AWS' ? 'Cloud Config' : 'Implementation' },
    { step: '04', title: project.metric?.value || 'Outcome' },
  ];
}

export default function ArchitectureDiagram({ project }: Props) {
  const stages = deriveStages(project);
  const cols = stages.length <= 4 ? stages.length : 3;
  const rows = Math.ceil(stages.length / cols);

  const boxW = 216;
  const boxH = 82;
  const gapX = 28;
  const gapY = 38;
  const padX = 16;
  const padY = 16;

  const svgW = padX * 2 + cols * boxW + (cols - 1) * gapX;
  const svgH = padY * 2 + rows * boxH + (rows - 1) * gapY;

  const coords = stages.map((_, idx) => {
    const row = Math.floor(idx / cols);
    const colInRow = idx % cols;
    const effectiveCol = row % 2 === 1 ? cols - 1 - colInRow : colInRow;
    const x = padX + effectiveCol * (boxW + gapX);
    const y = padY + row * (boxH + gapY);
    return { x, y, row };
  });

  const connectorPaths = stages.slice(0, -1).map((_, idx) => {
    const a = coords[idx];
    const b = coords[idx + 1];

    if (a.row === b.row) {
      const y = a.y + boxH / 2;
      if (b.x > a.x) {
        return `M ${a.x + boxW} ${y} L ${b.x} ${y}`;
      }
      return `M ${a.x} ${y} L ${b.x + boxW} ${y}`;
    }

    const xMidA = a.x + boxW / 2;
    const xMidB = b.x + boxW / 2;
    const yMid = a.y + boxH + gapY / 2;
    return `M ${xMidA} ${a.y + boxH} L ${xMidA} ${yMid} L ${xMidB} ${yMid} L ${xMidB} ${b.y}`;
  });

  return (
    <div className="arch-svg-shell" aria-label={`${project.title} self-drawing architecture diagram`}>
      <div className="arch-svg-bar">
        <span className="arch-svg-dot" aria-hidden="true" />
        <span className="arch-svg-caption">SYSTEM SCHEMATIC // {project.shortTitle.toUpperCase()}</span>
      </div>

      <svg
        className="arch-svg-canvas"
        viewBox={`0 0 ${svgW} ${svgH}`}
        role="img"
        aria-label={`Architecture schematic with ${stages.length} stages`}
      >
        {connectorPaths.map((d, idx) => (
          <path
            key={`conn-${idx}`}
            d={d}
            className="arch-draw-line"
            pathLength={100}
            style={{ animationDelay: `${160 + idx * 140}ms` }}
          />
        ))}

        {stages.map((stage, idx) => {
          const { x, y } = coords[idx];
          const isLast = idx === stages.length - 1;
          const wrappedTitle = wrapLines(stage.title, 22);
          const hasSub = Boolean(stage.mappedSublabel);
          const titleStartY = hasSub ? 40 : wrappedTitle.length > 1 ? 42 : 49;

          return (
            <g
              key={stage.step + stage.title}
              className={`arch-draw-node ${isLast ? 'terminal-node' : ''}`}
              transform={`translate(${x}, ${y})`}
              style={{ animationDelay: `${idx * 120}ms` }}
            >
              <rect
                width={boxW}
                height={boxH}
                rx="10"
                className="arch-node-rect"
                pathLength={100}
                style={{ animationDelay: `${idx * 120}ms` }}
              />
              <rect x="12" y="10" width="22" height="14" rx="4" className="arch-step-pill" />
              <text x="23" y="20" textAnchor="middle" className="arch-step-text">
                {stage.step}
              </text>
              <circle cx={boxW - 14} cy="17" r="3" className="arch-node-led" />

              <text x="12" y={titleStartY} className="arch-node-title">
                {wrappedTitle.map((line, lineIdx) => (
                  <tspan key={lineIdx} x="12" dy={lineIdx === 0 ? 0 : 15}>
                    {line}
                  </tspan>
                ))}
              </text>

              {stage.mappedSublabel && (
                <text x="12" y={boxH - 12} className="arch-node-sub">
                  {stage.mappedSublabel}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
