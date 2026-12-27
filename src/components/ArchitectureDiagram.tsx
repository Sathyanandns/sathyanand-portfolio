import type { Project } from '../data/projects';

interface Props {
  project: Project;
}

interface DiagramStage {
  step: string;
  title: string;
  subtitle: string;
}

function deriveStages(project: Project): DiagramStage[] {
  if (project.pipeline && project.pipeline.length > 0) {
    return project.pipeline.slice(0, 6).map((stepName, index) => ({
      step: String(index + 1).padStart(2, '0'),
      title: stepName.length > 26 ? stepName.slice(0, 24) + '…' : stepName,
      subtitle: project.technologies[index] || project.category,
    }));
  }

  if (project.id === 'ml-aws-deployment') {
    return [
      { step: '01', title: 'Client Request', subtitle: 'HTTPS REST Call' },
      { step: '02', title: 'Nginx / Gunicorn', subtitle: 'Reverse Proxy' },
      { step: '03', title: 'EC2 + Flask API', subtitle: 'Inference Compute' },
      { step: '04', title: 'Amazon S3', subtitle: 'Model Artifacts' },
      { step: '05', title: 'AWS IAM Role', subtitle: 'Least-Privilege' },
    ];
  }

  // Fallback derived strictly from project category + real technologies
  const techs = project.technologies;
  return [
    { step: '01', title: 'Input Layer', subtitle: techs[0] || project.category },
    { step: '02', title: project.shortTitle, subtitle: techs[1] || 'Core Logic' },
    { step: '03', title: 'Processing', subtitle: techs[2] || 'Validation' },
    { step: '04', title: 'Output State', subtitle: project.metric?.value || 'Verified Result' },
  ];
}

export default function ArchitectureDiagram({ project }: Props) {
  const stages = deriveStages(project);
  const cols = stages.length <= 4 ? stages.length : 3;
  const rows = Math.ceil(stages.length / cols);

  const boxW = 212;
  const boxH = 66;
  const gapX = 28;
  const gapY = 44;
  const padX = 18;
  const padY = 18;

  const svgW = padX * 2 + cols * boxW + (cols - 1) * gapX;
  const svgH = padY * 2 + rows * boxH + (rows - 1) * gapY;

  const coords = stages.map((_, idx) => {
    const row = Math.floor(idx / cols);
    const colInRow = idx % cols;
    // Serpentine second row if 5-6 nodes so path flows smoothly right-to-left or straight
    const effectiveCol = row % 2 === 1 ? cols - 1 - colInRow : colInRow;
    const x = padX + effectiveCol * (boxW + gapX);
    const y = padY + row * (boxH + gapY);
    return { x, y, row, effectiveCol };
  });

  const connectorPaths = stages.slice(0, -1).map((_, idx) => {
    const a = coords[idx];
    const b = coords[idx + 1];

    if (a.row === b.row) {
      if (b.x > a.x) {
        const y = a.y + boxH / 2;
        return `M ${a.x + boxW} ${y} L ${b.x} ${y}`;
      }
      const y = a.y + boxH / 2;
      return `M ${a.x} ${y} L ${b.x + boxW} ${y}`;
    }

    // Drop vertically from bottom of end-of-row-1 to top of start-of-row-2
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
        {/* Self-drawing connector paths */}
        {connectorPaths.map((d, idx) => (
          <path
            key={`conn-${idx}`}
            d={d}
            className="arch-draw-line"
            pathLength={100}
            style={{ animationDelay: `${160 + idx * 140}ms` }}
          />
        ))}

        {/* Self-drawing node boxes + labels */}
        {stages.map((stage, idx) => {
          const { x, y } = coords[idx];
          const isLast = idx === stages.length - 1;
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
              <rect x="10" y="10" width="22" height="14" rx="4" className="arch-step-pill" />
              <text x="21" y="20" textAnchor="middle" className="arch-step-text">
                {stage.step}
              </text>
              <circle cx={boxW - 14} cy="17" r="3" className="arch-node-led" />
              <text x="12" y="40" className="arch-node-title">
                {stage.title}
              </text>
              <text x="12" y="56" className="arch-node-sub">
                {stage.subtitle}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
