import React from 'react';
import { MagneticButton } from '../UI/MotionPrimitives';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-flex">
        <div>
          <strong>LAKUM PUJA</strong> — Full Stack PHP &amp; Laravel Developer
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <a href="#projects" className="fx-drawn-link" style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Work</a>
          <a href="#about" className="fx-drawn-link" style={{ color: 'var(--text-muted)', fontWeight: 600 }}>About</a>
          <a href="#services" className="fx-drawn-link" style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Services</a>
          <a href="#contact" className="fx-drawn-link" style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Contact</a>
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
