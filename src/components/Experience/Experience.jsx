import React, { useState } from 'react';
import {
  SpotlightCard,
  ShrinkingHeadline,
  SectionIndicator
} from '../UI/MotionPrimitives';
import {
  useInView,
  useScrollVar,
  usePrefersReducedMotion
} from '../../hooks/useMotion';

// Reverse chronological order — Vibe Tech Labs roles kept strictly separate
const EXPERIENCE_ITEMS = [
  {
    id: 'vortex-aziel',
    date: 'AUGUST 2026 – PRESENT',
    role: 'Full Stack Developer',
    org: 'Vortex Aziel · Freelance',
    location: 'Ahmedabad, Gujarat, India',
    summary: 'Freelance Full Stack Developer building responsive, scalable web applications across frontend and backend—including database integration, APIs, authentication, CRUD functionality, admin dashboards, and responsive user interfaces.',
    tech: ['PHP', 'Laravel', 'MySQL', 'HTML', 'CSS', 'JavaScript', 'Bootstrap', 'REST APIs'],
    details: [
      'Built and customized web applications using PHP, Laravel, MySQL, HTML, CSS, JavaScript, and Bootstrap.',
      'Developed REST APIs, authentication systems, admin panels, CRUD modules, and database-driven features.',
      'Worked on eCommerce, CRM, business management, and custom web application projects.',
      'Fixed bugs, optimized functionality, improved responsiveness, and delivered client-focused solutions.',
      'Managed projects independently from requirements analysis and development through testing, debugging, and deployment.',
      'Focused on maintainable code and reliable, user-friendly web applications.'
    ]
  },
  {
    id: 'vibe-junior',
    date: 'FEBRUARY 2026 – JULY 2026',
    role: 'Junior PHP Developer',
    org: 'Vibe Tech Labs',
    location: 'Ahmedabad, Gujarat, India',
    summary: 'Contributed to the development and maintenance of dynamic, responsive, and scalable web applications, gaining hands-on experience with Laravel 12, MVC architecture, REST APIs, CRUD operations, database relationships, authentication, and Git.',
    tech: ['PHP', 'Laravel 12', 'MySQL', 'HTML', 'CSS', 'JavaScript', 'Bootstrap', 'Git'],
    details: [
      'Worked on eCommerce platforms, CRM systems, and admin dashboards.',
      'Contributed to supplier management systems and quotation modules.',
      'Developed product management and business automation features.',
      'Integrated new features and resolved application bugs.',
      'Improved functionality, implemented form validation, and managed database relationships.',
      'Improved responsive layouts and application usability.',
      'Collaborated with team members to understand requirements, troubleshoot issues, test features, and deliver reliable web solutions.',
      'Gained practical experience with Laravel 12, MVC architecture, MySQL, Git, API integration, debugging, responsive web design, and software development practices.'
    ]
  },
  {
    id: 'vibe-php',
    date: 'AUGUST 2025 – JANUARY 2026',
    role: 'PHP Developer',
    org: 'Vibe Tech Labs',
    location: 'Ahmedabad, Gujarat, India',
    summary: 'Developed and maintained web applications using PHP, Laravel, MySQL, HTML, CSS, JavaScript, and Bootstrap across CRM and Hotel Management systems.',
    tech: ['PHP', 'Laravel', 'MySQL', 'HTML', 'CSS', 'JavaScript', 'Bootstrap'],
    details: [
      'Developed and enhanced CRM modules, including lead management, quotation generation, PDF reports, user authentication, and database management.',
      'Worked on Hotel Management System features, including payment modules, booking management, checkout improvements, currency localization, and responsive UI enhancements.',
      'Fixed bugs and optimized SQL queries.',
      'Improved application performance and reliability.',
      'Collaborated with the development team to deliver reliable web solutions.'
    ]
  }
];

const EDUCATION_ITEMS = [
  {
    id: 'gtu-mca',
    date: 'JULY 2025 – MAY 2027 · ONGOING',
    role: 'Master of Computer Applications (MCA)',
    org: 'Gujarat Technological University (GTU)',
    location: 'Information Technology',
    summary: 'Ongoing postgraduate degree specializing in Information Technology.',
    tech: [],
    details: [
      'Degree: Master of Computer Applications (MCA) — Information Technology.',
      'Status: Ongoing postgraduate education (July 2025 – May 2027).'
    ]
  },
  {
    id: 'varmora-bca',
    date: 'JUNE 2022 – APRIL 2025',
    role: 'Bachelor of Computer Applications (BCA)',
    org: 'Smt. S. J. Varmora B.B.A./B.C.A. Mahila College, Wadhwan City',
    location: 'Information Technology',
    summary: 'Undergraduate degree focused on Information Technology.',
    tech: [],
    details: [
      'Degree: Bachelor of Computer Applications (BCA) — Information Technology.',
      'Completed: June 2022 – April 2025.'
    ]
  }
];

const TimelineEntry = ({ item, isExpanded, onToggle }) => (
  <div className="timeline-item">
    <span className="timeline-date">{item.date}</span>
    <h4 className="timeline-role">{item.role}</h4>
    <div className="timeline-company">
      {item.org}{item.location ? ` · ${item.location}` : ''}
    </div>
    <p style={{ color: 'var(--mono-silver)', fontSize: '0.94rem', marginBottom: 0 }}>
      {item.summary}
    </p>
    {item.tech.length > 0 && (
      <div className="tech-tag-row" style={{ marginTop: '0.75rem', marginBottom: '0.2rem' }}>
        {item.tech.map((t) => (
          <span key={t} className="tech-tag">{t}</span>
        ))}
      </div>
    )}
    <button
      type="button"
      className="tl-expand-btn"
      aria-expanded={isExpanded}
      aria-controls={`tl-detail-${item.id}`}
      onClick={() => onToggle(item.id)}
    >
      <span>{isExpanded ? 'Hide Responsibilities' : 'View Details'}</span>
      <span aria-hidden="true">{isExpanded ? '−' : '+'}</span>
    </button>
    <div
      id={`tl-detail-${item.id}`}
      className={`tl-details-collapse ${isExpanded ? 'is-open' : ''}`}
    >
      <div className="tl-details-inner">
        <ul className="tl-details-list">
          {item.details.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);

const Experience = () => {
  const reduced = usePrefersReducedMotion();
  const [sectionRef, isVisible] = useInView({ threshold: 0.08 });
  const tlRef = useScrollVar('--tl-p', 'draw', reduced);
  const [expandedId, setExpandedId] = useState('vortex-aziel');

  const handleToggle = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="experience" id="experience" ref={sectionRef}>
      <div className="container">
        <div className={`text-center reveal ${isVisible ? 'active is-visible' : ''}`}>
          <SectionIndicator index="05" label="Developer's Journey" />
          <ShrinkingHeadline as="h2" className="section-title">
            EXPERIENCE &amp; <span className="font-serif">EDUCATION</span>
          </ShrinkingHeadline>
          <p className="section-description">
            Verified employment history in reverse chronological order and academic qualifications. Expand any milestone to review responsibilities.
          </p>
        </div>

        <div
          ref={tlRef}
          className={`timeline-grid reveal ${isVisible ? 'active is-visible' : ''}`}
          style={{ transitionDelay: '100ms' }}
        >
          <SpotlightCard className="timeline-box" maxTilt={2.6} velocityBoost={0.7}>
            <div className="timeline-box-inner">
              <h3 className="section-title" style={{ fontSize: '1.85rem', marginBottom: '2rem' }}>
                PROFESSIONAL EXPERIENCE
              </h3>

              <div className="timeline-list">
                <div className="timeline-rail" aria-hidden="true">
                  <span className="timeline-rail-fill" />
                </div>
                {EXPERIENCE_ITEMS.map((item) => (
                  <TimelineEntry
                    key={item.id}
                    item={item}
                    isExpanded={expandedId === item.id}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard className="timeline-box" maxTilt={2.6} velocityBoost={0.7}>
            <div className="timeline-box-inner">
              <h3 className="section-title" style={{ fontSize: '1.85rem', marginBottom: '2rem' }}>
                EDUCATION
              </h3>

              <div className="timeline-list">
                <div className="timeline-rail" aria-hidden="true">
                  <span className="timeline-rail-fill" />
                </div>
                {EDUCATION_ITEMS.map((item) => (
                  <TimelineEntry
                    key={item.id}
                    item={item}
                    isExpanded={expandedId === item.id}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
};

export default Experience;
