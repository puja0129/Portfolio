import React from 'react';
import {
  SpotlightCard,
  ShrinkingHeadline,
  AmbientShapes,
  SectionIndicator
} from '../UI/MotionPrimitives';
import {
  useInView,
  useScrollVar,
  usePrefersReducedMotion
} from '../../hooks/useMotion';

const PROCESS_STEPS = [
  {
    num: '01',
    icon: 'fas fa-search',
    title: 'DISCOVER',
    desc: 'Research, system analysis, & understanding core business goals.'
  },
  {
    num: '02',
    icon: 'fas fa-sitemap',
    title: 'DEFINE',
    desc: 'Database schema normalization, REST API routes, & MVC architecture.'
  },
  {
    num: '03',
    icon: 'fas fa-code',
    title: 'DEVELOP',
    desc: 'Clean Laravel backend coding, security validation, & API integrations.'
  },
  {
    num: '04',
    icon: 'fas fa-laptop-code',
    title: 'FRONTEND',
    desc: 'Responsive UI implementation with Vanilla JS and CSS3 animations.'
  },
  {
    num: '05',
    icon: 'fas fa-rocket',
    title: 'DELIVER',
    desc: 'Comprehensive QA testing, performance tuning, & deployment launch.'
  }
];

const Process = () => {
  const reduced = usePrefersReducedMotion();
  const [sectionRef, isVisible] = useInView({ threshold: 0.12 });
  const drawRef = useScrollVar('--process-p', 'draw', reduced);

  return (
    <section className="process" id="process" ref={sectionRef}>
      <AmbientShapes variant="process" />

      <div className="container">
        <div className={`text-center reveal ${isVisible ? 'active is-visible' : ''}`}>
          <SectionIndicator index="04" label="Methodology" />
          <ShrinkingHeadline as="h2" className="section-title">
            MY ENGINEERING <span className="font-serif">PROCESS</span>
          </ShrinkingHeadline>
          <p className="section-description">
            A structured 5-step approach to turning complex requirements into clean, scalable software.
          </p>
        </div>

        <div
          ref={drawRef}
          className={`process-timeline-wrap ${isVisible ? 'is-visible' : ''}`}
        >
          {/* Progressive scroll-drawn timeline connector */}
          <svg
            className="process-connector-svg"
            viewBox="0 0 1000 4"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line x1="0" y1="2" x2="1000" y2="2" className="process-connector-bg" />
            <line x1="0" y1="2" x2="1000" y2="2" className="process-connector-fill" />
          </svg>

          <div className="process-grid">
            {PROCESS_STEPS.map((step, idx) => (
              <SpotlightCard
                key={step.num}
                className="process-step"
                style={{ '--step-idx': idx }}
                maxTilt={4.5}
                velocityBoost={1.2}
              >
                <div className="process-step-inner">
                  <div className="process-step-dot" aria-hidden="true" />
                  <span className="process-num">{step.num}</span>
                  <div className="process-icon">
                    <i className={step.icon} aria-hidden="true"></i>
                  </div>
                  <h3 className="process-title">{step.title}</h3>
                  <p className="process-desc">{step.desc}</p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Process;
