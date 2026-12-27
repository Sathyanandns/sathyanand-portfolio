import type { Project } from '../data/projects';

// Strictly explicit notation equivalents ONLY — no fuzzy substrings or unrelated tech inference.
const EXPLICIT_SKILL_ALIASES: Record<string, string[]> = {
  'AWS IAM': ['aws iam', 'aws iam policies'],
  'Basic NLP': ['nlp'],
  'Ollama (Local LLMs)': ['ollama'],
  'REST APIs': ['rest api', 'rest apis'],
  'JSON-RPC / XML-RPC': ['json-rpc', 'xml-rpc'],
  'Linux (Ubuntu/CentOS)': ['linux'],
  Excel: ['excel', 'excel ingestion'],
};

function getNormalizedTargets(skill: string): string[] {
  const aliases = EXPLICIT_SKILL_ALIASES[skill];
  if (aliases) return aliases;
  return [skill.toLowerCase()];
}

export function doesTechTagMatchSkill(techTag: string, skill: string | null): boolean {
  if (!skill) return false;
  const targets = getNormalizedTargets(skill);
  const normalizedTag = techTag.toLowerCase();
  return targets.some((target) => normalizedTag === target);
}

export function getMatchingProjects(skill: string, projects: Project[]): Project[] {
  const targets = getNormalizedTargets(skill);

  return projects.filter((project) =>
    project.technologies.some((tech) => {
      const normalizedTech = tech.toLowerCase();
      return targets.some((target) => normalizedTech === target);
    })
  );
}

export function doesProjectMatchSkill(project: Project, skill: string | null): boolean {
  if (!skill) return false;
  return getMatchingProjects(skill, [project]).length > 0;
}
