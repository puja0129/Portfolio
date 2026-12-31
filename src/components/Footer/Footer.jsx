import React from 'react';
import { MagneticButton } from '../UI/MotionPrimitives';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-flex">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span className="logo-symbol" style={{ width: '28px', height: '28px', fontSize: '0.72rem' }}>PL</span>
          <span>
            <strong style={{ color: 'var(--atelier-cloud)' }}>LAKUM PUJA</strong> — The Digital Atelier
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <a href="#projects" className="fx-drawn-link" style={{ color: 'var(--atelier-bidwell)', fontWeight: 600 }}>Work</a>
          <a href="#blueprint" className="fx-drawn-link" style={{ color: 'var(--atelier-bidwell)', fontWeight: 600 }}>Blueprint</a>
          <a href="#about" className="fx-drawn-link" style={{ color: 'var(--atelier-bidwell)', fontWeight: 600 }}>About</a>
          <a href="#experience" className="fx-drawn-link" style={{ color: 'var(--atelier-bidwell)', fontWeight: 600 }}>Journey</a>
          <a href="#contact" className="fx-drawn-link" style={{ color: 'var(--atelier-bidwell)', fontWeight: 600 }}>Contact</a>
        </div>
        <div>
          &copy; 2026 Lakum Puja. All Rights Reserved.
        </div>
        <div className="social-links">
          <MagneticButton
            as="a"
            href="https://www.linkedin.com/in/puja-lakum-2ab619283/"
            target="_blank"
            rel="noopener noreferrer"
            className="social-circle"
            aria-label="LinkedIn"
            strength={0.28}
            maxOffset={5}
          >
            <i className="fab fa-linkedin-in" aria-hidden="true"></i>
          </MagneticButton>
          <MagneticButton
            as="a"
            href="https://github.com/puja0129"
            target="_blank"
            rel="noopener noreferrer"
            className="social-circle"
            aria-label="GitHub"
            strength={0.28}
            maxOffset={5}
          >
            <i className="fab fa-github" aria-hidden="true"></i>
          </MagneticButton>
          <MagneticButton
            as="a"
            href="mailto:lakumpuja@gmail.com"
            className="social-circle"
            aria-label="Email"
            strength={0.28}
            maxOffset={5}
          >
            <i className="fas fa-envelope" aria-hidden="true"></i>
          </MagneticButton>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
