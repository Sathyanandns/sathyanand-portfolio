import type { Project } from '../data/projects';

const SKILL_ALIASES: Record<string, string[]> = {
  'Cloud Deployment': ['AWS EC2', 'AWS S3', 'Cloud Security'],
  'Cloud Data Pipelines': ['ETL', 'Data Processing', 'AWS S3'],
  'Static Website Hosting': ['AWS S3', 'S3 Hosting'],
  'AWS IAM': ['AWS IAM', 'AWS IAM Policies', 'Least Privilege'],
  'Supervised Classification': ['Scikit-learn', 'XGBoost', 'Random Forest', 'SVM'],
  'Basic NLP': ['NLP', 'TF-IDF', 'Text Mining'],
  'Feature Engineering': ['Feature Engineering', 'TF-IDF', 'Pandas'],
  'Ollama (Local LLMs)': ['Ollama', 'LLaMA 3', 'Prompt Engineering'],
  'JSON-RPC / XML-RPC': ['JSON-RPC', 'XML-RPC'],
  'REST APIs': ['REST API', 'REST APIs', 'Flask'],
  'Excel': ['Excel Ingestion', 'EVM Analytics'],
  'Linux (Ubuntu/CentOS)': ['Linux'],
  'TCP/IP Fundamentals': ['REST API', 'AWS EC2'],
  'DNS Fundamentals': ['AWS S3'],
};

export function getMatchingProjects(skill: string, projects: Project[]): Project[] {
  const aliases = SKILL_ALIASES[skill] || [skill];
  const normalizedTargets = aliases.map((s) => s.toLowerCase());
  const normalizedSkill = skill.toLowerCase();

  return projects.filter((project) => {
    const techLower = project.technologies.map((t) => t.toLowerCase());
    if (techLower.some((t) => t === normalizedSkill || t.includes(normalizedSkill))) {
      return true;
    }
    return techLower.some((t) =>
      normalizedTargets.some((target) => t === target || t.includes(target) || target.includes(t))
    );
  });
}

export function doesProjectMatchSkill(project: Project, skill: string | null): boolean {
  if (!skill) return false;
  return getMatchingProjects(skill, [project]).length > 0;
}
