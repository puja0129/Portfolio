import React from 'react';
import {
  SpotlightCard,
  ShrinkingHeadline,
  SkeletonImage,
  SectionIndicator
} from '../UI/MotionPrimitives';
import { useInView } from '../../hooks/useMotion';

const STACK_TOOLS = [
  { name: 'PHP 8+', icon: 'fab fa-php' },
  { name: 'Laravel', icon: 'fab fa-laravel' },
  { name: 'MySQL', icon: 'fas fa-database' },
  { name: 'JavaScript', icon: 'fab fa-js' },
  { name: 'HTML5', icon: 'fab fa-html5' },
  { name: 'CSS3', icon: 'fab fa-css3-alt' },
  { name: 'Git', icon: 'fab fa-git-alt' },
  { name: 'Postman', icon: 'fas fa-terminal' }
];

const PORTRAIT_URL = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80';

const About = () => {
  const [aboutRef, isVisible] = useInView({ threshold: 0.12 });

  return (
    <section className="about" id="about" ref={aboutRef}>
      <div className="container tools-about-grid">
        {/* Tools & Technologies Grid (no duplicate section number) */}
        <SpotlightCard
          className={`tools-box reveal ${isVisible ? 'active is-visible' : ''}`}
          maxTilt={3.2}
          velocityBoost={0.9}
        >
          <div className="tools-box-inner">
            <span className="fx-section-indicator" style={{ marginBottom: '0.6rem' }}>
              <span className="fx-indicator-label">Tools &amp; Technologies</span>
            </span>
            <h3 className="section-title" style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>MY STACK</h3>
            <p style={{ color: 'var(--atelier-bidwell)', fontSize: '0.95rem' }}>
              Languages, backend frameworks, databases, and developer environments I use daily.
            </p>

            <div className="tools-grid">
              {STACK_TOOLS.map((tool, idx) => (
                <div
                  key={tool.name}
                  className="tool-item"
                  style={{ transitionDelay: isVisible ? `${idx * 35}ms` : '0ms' }}
                >
                  <div className="tool-circle">
                    <i className={tool.icon} aria-hidden="true"></i>
                  </div>
                  <span className="tool-name">{tool.name}</span>
                </div>
              ))}
            </div>
          </div>
        </SpotlightCard>

        {/* About Me Column with fixed signature / portrait spacing */}
        <div
          className={`about-box-right reveal ${isVisible ? 'active is-visible' : ''}`}
          style={{ transitionDelay: '120ms' }}
        >
          <SectionIndicator index="03" label="About Me ✦" />
          <ShrinkingHeadline as="h2" className="section-title">
            FULL STACK <span className="font-serif">CREATOR</span>
          </ShrinkingHeadline>
          <p style={{ color: 'var(--atelier-bidwell)', fontSize: '1.05rem', lineHeight: 1.8 }}>
            I&apos;m a Full Stack PHP &amp; Laravel Developer with a passion for minimal aesthetics, thoughtful user experiences, robust backend systems, and purposeful database design. I partner with tech teams and businesses to create digital solutions that are not only beautiful, but built to perform.
          </p>

          <div className="about-signature-row">
            <span className="about-signature">Lakum Puja</span>
            <div className="arch-decor-frame">
              <SkeletonImage
                src={PORTRAIT_URL}
                alt="Lakum Puja"
                curtain
                revealed={isVisible}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
