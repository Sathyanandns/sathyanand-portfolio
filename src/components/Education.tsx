import { useEffect, useRef, useState } from 'react';
import { useInView } from '../hooks/useInView';
import { educationData, experienceData } from '../data/skills';
import { GraduationCap, Briefcase, MapPin, Calendar } from 'lucide-react';

function useTimelineScrollFill(ref: React.RefObject<HTMLDivElement | null>) {
  const [fillPct, setFillPct] = useState<number>(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 100;
    }
    return 0;
  });

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.72;
      const progress = (triggerY - rect.top) / Math.max(rect.height, 1);
      const clamped = Math.max(0, Math.min(1, progress)) * 100;
      setFillPct(Math.round(clamped));
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref]);

  return fillPct;
}

export default function Education() {
  const { ref: headerRef, isInView: headerInView } = useInView(0.02);
  const expTrackRef = useRef<HTMLDivElement | null>(null);
  const eduTrackRef = useRef<HTMLDivElement | null>(null);
  const { isInView: expInView } = useInView(0.02, expTrackRef);
  const { isInView: eduInView } = useInView(0.02, eduTrackRef);

  const expFill = useTimelineScrollFill(expTrackRef);
  const eduFill = useTimelineScrollFill(eduTrackRef);

  return (
    <section id="education" className="section">
      <div className="container">
        {/* Experience Header */}
        <div
          className={`section-header animate-in ${headerInView ? 'visible' : ''}`}
          ref={headerRef}
        >
          <span className="section-label">
            <Briefcase size={14} /> Experience
          </span>
          <h2 className="section-title">Work Experience</h2>
          <p className="section-subtitle">
            Current engineering role and prior practical robotics internship experience.
          </p>
        </div>

        {/* Experience Timeline with scroll fill */}
        <div
          className="education-timeline"
          style={{ marginBottom: '64px' }}
          ref={expTrackRef}
        >
          <div
            className="timeline-progress-fill"
            style={{ height: `calc(${expFill}% - 12px)` }}
            aria-hidden="true"
          />
          {experienceData.map((exp, i) => {
            const thresholdPct = ((i + 0.15) / experienceData.length) * 100;
            const dotLit = expFill >= thresholdPct;
            return (
              <div
                key={exp.role + exp.company}
                className={`education-item animate-in ${expInView ? 'visible' : ''}`}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className={`education-dot ${dotLit ? 'lit' : ''}`} />
                <div className="education-card">
                  <div className="education-period">
                    <Calendar size={13} style={{ display: 'inline', marginRight: '6px' }} />
                    {exp.period}
                    {exp.type ? ` • ${exp.type}` : ''}
                  </div>
                  <h3 className="education-degree">{exp.role}</h3>
                  <p className="education-institution">
                    <MapPin size={14} /> {exp.company}
                    {exp.location ? `, ${exp.location}` : ''}
                  </p>
                  {exp.bullets.length > 0 && (
                    <ul
                      style={{
                        marginTop: '12px',
                        paddingLeft: '18px',
                        color: 'var(--text-secondary)',
                        fontSize: '0.9rem',
                        lineHeight: '1.6',
                        listStyleType: 'disc',
                      }}
                    >
                      {exp.bullets.map((b, idx) => (
                        <li key={idx} style={{ marginBottom: '4px' }}>
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Education Header */}
        <div className={`section-header animate-in ${eduInView ? 'visible' : ''}`}>
          <span className="section-label">
            <GraduationCap size={14} /> Education
          </span>
          <h2 className="section-title">Academic Background</h2>
          <p className="section-subtitle">
            Formal postgraduate and undergraduate degree qualifications in Computer Applications.
          </p>
        </div>

        {/* Education Timeline with scroll fill */}
        <div className="education-timeline" ref={eduTrackRef}>
          <div
            className="timeline-progress-fill"
            style={{ height: `calc(${eduFill}% - 12px)` }}
            aria-hidden="true"
          />
          {educationData.map((edu, i) => {
            const thresholdPct = ((i + 0.25) / educationData.length) * 100;
            const dotLit = eduFill >= thresholdPct;
            return (
              <div
                key={edu.degree}
                className={`education-item animate-in ${eduInView ? 'visible' : ''}`}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className={`education-dot ${dotLit ? 'lit' : ''}`} />
                <div className="education-card">
                  <div className="education-period">{edu.period}</div>
                  <h3 className="education-degree">{edu.degree}</h3>
                  <p className="education-institution">
                    <MapPin size={14} /> {edu.institution}, {edu.location}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
