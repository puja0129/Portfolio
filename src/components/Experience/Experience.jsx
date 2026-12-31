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

const EXPERIENCE_ITEMS = [
  {
    id: 'php-intern',
    date: '2024 – PRESENT',
    role: 'PHP Developer Intern',
    org: 'Software Development Company',
    summary: 'Architected CRM modules, Laravel RESTful APIs, MySQL database schemas, AI integrations, and custom admin panels.',
    details: [
      'Developed dynamic web applications and custom CRM modules using PHP and Laravel.',
      'Architected RESTful APIs for mobile and front-end integration with Postman testing.',
      'Implemented secure user authentication, role-based permissions, and MySQL queries.',
      'Integrated AI tools and APIs to enhance application automation and user experience.'
    ]
  }
];

const EDUCATION_ITEMS = [
  {
    id: 'mca',
    date: 'PURSUING (2025 – 2027)',
    role: 'Master of Computer Applications (MCA)',
    org: 'Computer Science & Information Technology',
    summary: 'Currently pursuing MCA degree, specializing in Advanced Web Architecture, Cloud Systems, Database Administration, and AI Integration (Completion expected in 2027).',
    details: [
      'Focus areas: Advanced Web Architecture, Cloud Systems, Database Administration, and AI Integration.',
      'Applied alongside real PHP/Laravel backend engineering and full-stack project development.'
    ]
  },
  {
    id: 'bca',
    date: 'COMPLETED',
    role: 'Bachelor of Computer Applications (BCA)',
    org: 'Computer Science & Information Technology',
    summary: 'Core Computer Science, Object-Oriented Programming (Java, C++), Web Dev, and Relational Databases.',
    details: [
      'Foundation in Object-Oriented Programming (Java, C++), Web Development, and Relational Databases.',
      'Built strong academic groundwork leading into full-stack PHP, Laravel, and MySQL engineering.'
    ]
  }
];

const TimelineEntry = ({ item, isExpanded, onToggle }) => (
  <div className="timeline-item">
    <span className="timeline-date">{item.date}</span>
    <h4 className="timeline-role">{item.role}</h4>
    <div className="timeline-company">{item.org}</div>
    <p style={{ color: 'var(--atelier-bidwell)', fontSize: '0.95rem', marginBottom: 0 }}>
      {item.summary}
    </p>
    <button
      type="button"
      className="tl-expand-btn"
      aria-expanded={isExpanded}
      aria-controls={`tl-detail-${item.id}`}
      onClick={() => onToggle(item.id)}
    >
      <span>{isExpanded ? 'Hide Details' : 'View Milestones'}</span>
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
  const [sectionRef, isVisible] = useInView({ threshold: 0.12 });
  const tlRef = useScrollVar('--tl-p', 'draw', reduced);
  const [expandedId, setExpandedId] = useState('php-intern');

  const handleToggle = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="experience" id="experience" ref={sectionRef}>
      <div className="container">
        <div className={`text-center reveal ${isVisible ? 'active is-visible' : ''}`}>
          <SectionIndicator index="05" label="Development Journey" />
          <ShrinkingHeadline as="h2" className="section-title">
            EXPERIENCE &amp; <span className="font-serif">EDUCATION</span>
          </ShrinkingHeadline>
          <p className="section-description">
            My professional journey and academic foundations in computer science. Select any milestone to expand details.
          </p>
        </div>

        <div
          ref={tlRef}
          className={`timeline-grid reveal ${isVisible ? 'active is-visible' : ''}`}
          style={{ transitionDelay: '100ms' }}
        >
          <SpotlightCard className="timeline-box" maxTilt={2.8} velocityBoost={0.8}>
            <div className="timeline-box-inner">
              <h3 className="section-title" style={{ fontSize: '1.85rem', marginBottom: '2rem' }}>
                WORK EXPERIENCE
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

          <SpotlightCard className="timeline-box" maxTilt={2.8} velocityBoost={0.8}>
            <div className="timeline-box-inner">
              <h3 className="section-title" style={{ fontSize: '1.85rem', marginBottom: '2rem' }}>
                ACADEMIC DEGREES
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
