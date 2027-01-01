import { useInView } from '../hooks/useInView';
import { languages } from '../data/skills';
import { Globe } from 'lucide-react';

/** Compact language strip, rendered at the end of the "What I Bring" section. */
export default function Languages() {
  const { ref, isInView } = useInView(0.1);

  return (
    <div className={`languages-strip animate-in ${isInView ? 'visible' : ''}`} ref={ref}>
      <h3 className="languages-strip-title">
        <Globe size={16} aria-hidden="true" /> Languages
      </h3>
      <ul className="languages-list">
        {languages.map((lang) => (
          <li key={lang.name} className="language-card">
            <span className="language-name">{lang.name}</span>
            <span className="language-level">{lang.level}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
