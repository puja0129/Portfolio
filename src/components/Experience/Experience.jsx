import React from 'react';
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

const Experience = () => {
  const reduced = usePrefersReducedMotion();
  const [sectionRef, isVisible] = useInView({ threshold: 0.12 });
  const tlRef = useScrollVar('--tl-p', 'draw', reduced);

  return (
    <section className="experience" id="experience" ref={sectionRef}>
      <div className="container">
        <div className={`text-center reveal ${isVisible ? 'active is-visible' : ''}`}>
          <SectionIndicator index="04" label="Background" />
          <ShrinkingHeadline as="h2" className="section-title">
            EXPERIENCE &amp; <span className="font-serif">EDUCATION</span>
          </ShrinkingHeadline>
          <p className="section-description">
            My professional journey and academic foundations in computer science.
          </p>
        </div>

        <div
          ref={tlRef}
          className={`timeline-grid reveal ${isVisible ? 'active is-visible' : ''}`}
          style={{ transitionDelay: '100ms' }}
        >
          {/* Experience Column */}
          <SpotlightCard className="timeline-box" maxTilt={3.2} velocityBoost={0.9}>
            <div className="timeline-box-inner">
              <h3 className="section-title" style={{ fontSize: '2rem', marginBottom: '2rem' }}>
                WORK EXPERIENCE
              </h3>

              <div className="timeline-list">
                <div className="timeline-rail" aria-hidden="true">
                  <span className="timeline-rail-fill" />
                </div>

                <div className="timeline-item">
                  <span className="timeline-date">2024 - PRESENT</span>
                  <h4 className="timeline-role">PHP Developer Intern</h4>
                  <div className="timeline-company">Software Development Company</div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    Architected CRM modules, Laravel RESTful APIs, MySQL database schemas, AI integrations, and custom admin panels.
                  </p>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* Education Column */}
          <SpotlightCard className="timeline-box" maxTilt={3.2} velocityBoost={0.9}>
            <div className="timeline-box-inner">
              <h3 className="section-title" style={{ fontSize: '2rem', marginBottom: '2rem' }}>
                ACADEMIC DEGREES
              </h3>

              <div className="timeline-list">
                <div className="timeline-rail" aria-hidden="true">
                  <span className="timeline-rail-fill" />
                </div>

                <div className="timeline-item">
                  <span className="timeline-date">PURSUING (2025 - 2027)</span>
                  <h4 className="timeline-role">Master of Computer Applications (MCA)</h4>
                  <div className="timeline-company">Computer Science &amp; Information Technology</div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    Currently pursuing MCA degree, specializing in Advanced Web Architecture, Cloud Systems, Database Administration, and AI Integration (Completion expected in 2027).
                  </p>
                </div>

                <div className="timeline-item">
                  <span className="timeline-date">COMPLETED</span>
                  <h4 className="timeline-role">Bachelor of Computer Applications (BCA)</h4>
                  <div className="timeline-company">Computer Science &amp; Information Technology</div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    Core Computer Science, Object-Oriented Programming (Java, C++), Web Dev, and Relational Databases.
                  </p>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
};

export default Experience;
