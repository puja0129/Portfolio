import React from 'react';
import {
  SpotlightCard,
  ShrinkingHeadline,
  SectionIndicator
} from '../UI/MotionPrimitives';
import { useInView } from '../../hooks/useMotion';

const SERVICES_LIST = [
  {
    index: '01',
    icon: 'fas fa-globe',
    title: 'Website Development',
    desc: 'Clean, fast, and fully responsive custom web applications built with modern standards.'
  },
  {
    index: '02',
    icon: 'fab fa-laravel',
    title: 'Laravel Development',
    desc: 'Scalable backend applications, MVC architecture, and Eloquent ORM engine development.'
  },
  {
    index: '03',
    icon: 'fab fa-php',
    title: 'PHP Custom Solutions',
    desc: 'Robust PHP scripts, server-side data processors, and dynamic content management engines.'
  },
  {
    index: '04',
    icon: 'fas fa-chart-line',
    title: 'CRM System Development',
    desc: 'Custom lead management platforms, role-based permissions, and analytics dashboards.'
  },
  {
    index: '05',
    icon: 'fas fa-plug',
    title: 'API Integration',
    desc: 'Secure RESTful API development, JSON data endpoints, and third-party payment gateways.'
  },
  {
    index: '06',
    icon: 'fas fa-database',
    title: 'Database Design',
    desc: 'Relational MySQL database modeling, query optimization, indexing, and data security.'
  }
];

const Services = () => {
  const [servicesRef, isVisible] = useInView({ threshold: 0.1 });

  return (
    <section className="services" id="services" ref={servicesRef}>
      <div className="container">
        <div className={`text-center reveal ${isVisible ? 'active is-visible' : ''}`}>
          <SectionIndicator index="06" label="What I Do" />
          <ShrinkingHeadline as="h2" className="section-title">
            MY <span className="font-serif">SERVICES</span>
          </ShrinkingHeadline>
          <p className="section-description">
            Tailored software development services designed for performance and growth.
          </p>
        </div>

        {/* CRED-inspired spotlight + Velocity Tilt (#18) + Growing Card (#1) */}
        <div className="services-grid">
          {SERVICES_LIST.map((service, idx) => (
            <div
              key={service.index}
              className={`reveal ${isVisible ? 'active' : ''}`}
              style={{ transitionDelay: isVisible ? `${idx * 70}ms` : '0ms' }}
            >
              <SpotlightCard
                className="service-card"
                maxTilt={5.2}
                velocityBoost={1.4}
                style={{ height: '100%' }}
              >
                <div className="service-card-inner">
                  <div className="service-card-top">
                    <div className="service-icon">
                      <i className={service.icon} aria-hidden="true"></i>
                    </div>
                    <span className="service-card-index">{service.index}</span>
                  </div>

                  <h3 className="service-title">{service.title}</h3>
                  <p className="service-desc">{service.desc}</p>

                  <a
                    href="#contact"
                    className="service-card-footer fx-drawn-link"
                    style={{ textDecoration: 'none' }}
                    aria-label={`Inquire about ${service.title}`}
                  >
                    <span>Discuss Service</span>
                    <span className="service-card-arrow" aria-hidden="true">↗</span>
                  </a>
                </div>
              </SpotlightCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
