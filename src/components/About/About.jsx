import React from 'react';
import {
  SpotlightCard,
  ShrinkingHeadline,
  SkeletonImage,
  SectionIndicator
} from '../UI/MotionPrimitives';
import { InkReveal } from '../UI/SignatureEffects';
import { useInView } from '../../hooks/useMotion';

const EXPERIENCE_AREAS = [
  'PHP and Laravel backend development',
  'CRM and eCommerce system development',
  'MySQL database design and management',
  'REST API integration',
  'CRUD operations and MVC architecture',
  'Admin panels and business management systems',
  'Debugging, maintenance, and feature development',
  'Responsive web interfaces and database-driven applications',
  'Authentication, business workflows, and application improvements'
];

const SKILL_CATEGORIES = [
  {
    index: '01',
    title: 'Backend Development',
    skills: ['PHP', 'Laravel', 'MVC Architecture', 'CRUD Operations', 'Authentication', 'REST APIs', 'Backend Application Development']
  },
  {
    index: '02',
    title: 'Database & Data Management',
    skills: ['MySQL', 'Database Design', 'Database Relationships', 'SQL Query Optimization']
  },
  {
    index: '03',
    title: 'Frontend & Web Development',
    skills: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'Responsive Web Design']
  },
  {
    index: '04',
    title: 'Business Applications',
    skills: ['CRM Systems', 'eCommerce Applications', 'Admin Dashboards', 'Supplier Management', 'Quotation Modules', 'Hotel Management Systems', 'Business Automation']
  },
  {
    index: '05',
    title: 'SEO & Technical Optimization',
    skills: ['Website Auditing', 'Technical SEO', 'SEO Audit Tools']
  },
  {
    index: '06',
    title: 'AI & Productivity',
    skills: ['Artificial Intelligence (AI)', 'ChatGPT', 'AI for Coding', 'AI Automation']
  }
];

const PORTRAIT_URL = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80';

const About = () => {
  const [aboutRef, isVisible] = useInView({ threshold: 0.08 });

  return (
    <section className="about" id="about" ref={aboutRef}>
      <div className="container">
        {/* Editorial Intro Grid */}
        <div className="tools-about-grid" style={{ alignItems: 'start', marginBottom: '4rem' }}>
          <div className={`about-box-right reveal ${isVisible ? 'active is-visible' : ''}`}>
            <SectionIndicator index="03" label="About Me" />
            <InkReveal revealed={isVisible}>
              <ShrinkingHeadline as="h2" className="section-title">
                PUJA <span className="font-serif">LAKUM</span>
              </ShrinkingHeadline>
            </InkReveal>

            {/* Short Introduction */}
            <p style={{ color: 'var(--mono-paper)', fontSize: '1.15rem', lineHeight: 1.75, marginBottom: '0.5rem' }}>
              I&apos;m Puja Lakum, a PHP and Laravel Developer focused on backend engineering and web application development.
            </p>

            {/* Development Focus */}
            <p style={{ color: 'var(--mono-silver)', fontSize: '1rem', lineHeight: 1.8 }}>
              I have hands-on experience with PHP, Laravel, MySQL, REST APIs, HTML, CSS, JavaScript, and MVC architecture. Through my internship and professional experience, I have contributed to real-world CRM systems, eCommerce platforms, booking systems, hotel management solutions, and business web applications.
            </p>

            {/* What I Enjoy */}
            <p style={{ color: 'var(--mono-silver)', fontSize: '0.98rem', lineHeight: 1.75 }}>
              I enjoy solving backend problems, improving existing systems, and translating business requirements into practical web applications.
            </p>

            {/* Professional Availability */}
            <div className="about-availability-card">
              <span className="cs-card-label" style={{ marginBottom: '0.35rem' }}>Availability</span>
              <p style={{ margin: 0, color: 'var(--mono-paper)', fontSize: '0.94rem', lineHeight: 1.65 }}>
                Interested in opportunities as a PHP Developer, Laravel Developer, Full Stack Developer, or Backend Developer. Open to full-time, freelance, and project-based opportunities.
              </p>
            </div>

            <div className="about-signature-row" style={{ marginTop: '1.25rem' }}>
              <span className="about-signature">Puja Lakum</span>
              <div className="arch-decor-frame">
                <SkeletonImage src={PORTRAIT_URL} alt="Puja Lakum" curtain revealed={isVisible} />
              </div>
            </div>
          </div>

          {/* Compact Core Expertise Column */}
          <SpotlightCard
            className={`tools-box reveal ${isVisible ? 'active is-visible' : ''}`}
            maxTilt={2.8}
            velocityBoost={0.8}
          >
            <div className="tools-box-inner">
              <span className="fx-section-indicator" style={{ marginBottom: '0.6rem' }}>
                <span className="fx-indicator-label">Practical Experience</span>
              </span>
              <h3 className="section-title" style={{ fontSize: '2rem', marginBottom: '1.25rem' }}>
                CORE EXPERTISE
              </h3>
              <ul className="about-expertise-list">
                {EXPERIENCE_AREAS.map((item) => (
                  <li key={item}>
                    <span className="about-exp-bullet" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </SpotlightCard>
        </div>

        {/* 6 Verified Top Skills & Technical Expertise Categories (No percentages) */}
        <div className={`reveal ${isVisible ? 'active is-visible' : ''}`} style={{ transitionDelay: '120ms' }}>
          <div style={{ marginBottom: '1.75rem' }}>
            <span className="fx-section-indicator" style={{ marginBottom: '0.5rem' }}>
              <span className="fx-indicator-label">Technical Expertise</span>
            </span>
            <h3 className="section-title" style={{ fontSize: '2.1rem', marginBottom: 0 }}>
              TOP <span className="font-serif">SKILLS</span>
            </h3>
          </div>

          <div className="skills-category-grid">
            {SKILL_CATEGORIES.map((cat) => (
              <SpotlightCard
                key={cat.index}
                className="skill-cat-card"
                maxTilt={3.2}
                velocityBoost={0.85}
              >
                <div className="skill-cat-inner">
                  <div className="skill-cat-head">
                    <span className="skill-cat-num">{cat.index}</span>
                    <h4 className="skill-cat-title">{cat.title}</h4>
                  </div>
                  <div className="skill-pill-wrap">
                    {cat.skills.map((skill) => (
                      <span key={skill} className="tech-tag">{skill}</span>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
