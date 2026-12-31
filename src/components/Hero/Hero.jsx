import React, { useState, useEffect, useRef } from 'react';
import {
  MagneticButton,
  SkeletonImage,
  AmbientShapes
} from '../UI/MotionPrimitives';
import { useScrollVar, usePrefersReducedMotion } from '../../hooks/useMotion';

const HERO_TITLES = [
  'Full Stack PHP & Laravel Developer',
  'MCA Student (2025-2027)',
  'Web Application Architect',
  'Problem Solver & Code Enthusiast'
];

const Hero = ({ onNavigate }) => {
  const [typingText, setTypingText] = useState('');
  const [resumeState, setResumeState] = useState('idle'); // idle | loading | success | error
  const [resumeProgress, setResumeProgress] = useState(0);
  const resetTimerRef = useRef(null);

  const reduced = usePrefersReducedMotion();
  const parallaxRef = useScrollVar('--hero-p', 'section', reduced);

  useEffect(() => {
    if (reduced) {
      setTypingText(HERO_TITLES[0]);
      return undefined;
    }

    let titleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let timer;

    const type = () => {
      const currentTitle = HERO_TITLES[titleIndex];

      if (isDeleting) {
        setTypingText(currentTitle.substring(0, charIndex - 1));
        charIndex--;
      } else {
        setTypingText(currentTitle.substring(0, charIndex + 1));
        charIndex++;
      }

      if (!isDeleting && charIndex === currentTitle.length) {
        isDeleting = true;
        timer = window.setTimeout(type, 2200);
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        titleIndex = (titleIndex + 1) % HERO_TITLES.length;
        timer = window.setTimeout(type, 500);
      } else {
        timer = window.setTimeout(type, isDeleting ? 35 : 70);
      }
    };

    timer = window.setTimeout(type, 70);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  // #17 Button to Progress + #4 Button to Tick — genuine fetch & Blob download
  const handleResumeDownload = async (e) => {
    // Let modified clicks (new tab / middle click) use native <a> href
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    if (resumeState === 'loading') return;

    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    setResumeState('loading');
    setResumeProgress(0.15);

    try {
      const response = await fetch('resume/Lakum_Puja_Resume.html');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      setResumeProgress(0.62);
      const blob = await response.blob();
      setResumeProgress(0.95);

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Lakum_Puja_Resume.html';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setResumeProgress(1);
      setResumeState('success');
      resetTimerRef.current = window.setTimeout(() => {
        setResumeState('idle');
        setResumeProgress(0);
      }, 2800);
    } catch {
      setResumeState('error');
      setResumeProgress(0);
      resetTimerRef.current = window.setTimeout(() => {
        setResumeState('idle');
      }, 3200);
    }
  };

  return (
    <section className="hero" id="hero" ref={parallaxRef}>
      {/* Subtle animated gradient glow using existing palette */}
      <div className="hero-ambient-glow" aria-hidden="true" />
      {/* #8 Grey Shapes */}
      <AmbientShapes variant="hero" />

      <div className="container hero-grid">
        <div className="hero-text-content">
          <span className="hero-greeting">Hello, I&apos;m</span>

          <h1 className="hero-name" aria-label="Lakum Puja">
            <span className="hero-name-word-mask">
              <span className="hero-name-word" style={{ '--word-delay': '0.12s' }}>LAKUM</span>
            </span>{' '}
            <span className="hero-name-word-mask">
              <span className="hero-name-word hero-name-sweep" style={{ '--word-delay': '0.24s' }}>PUJA</span>
            </span>
          </h1>

          {/* #3 Drawn Underline beneath role accent */}
          <span className="hero-title-tag">
            <span className="fx-drawn-accent">
              FULL STACK PHP &amp; LARAVEL DEVELOPER
              <svg
                className="fx-drawn-underline-svg"
                viewBox="0 0 260 12"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  className="fx-drawn-underline-path"
                  d="M2 8 Q130 2 258 7"
                />
              </svg>
            </span>
          </span>

          <div className="typing-container" aria-live="off">
            I am a <span className="typing-text" id="typing-text" style={{ borderRight: 'none' }}>{typingText}</span>
            <span
              className="cursor"
              aria-hidden="true"
              style={{
                display: 'inline-block',
                height: '1.15em',
                verticalAlign: 'text-bottom',
                borderRight: '2px solid var(--bg-dark-accent)',
                marginLeft: '2px',
                animation: reduced ? 'none' : 'blink 1s step-end infinite'
              }}
            />
          </div>

          <p className="hero-bio">
            I craft strategic, beautiful, and high-performance digital web experiences and Laravel backend architectures that connect brands with people and convert visitors into loyal clients.
          </p>

          <div className="hero-actions">
            {/* #16 Magnetic primary CTA */}
            <MagneticButton
              as="a"
              href="#projects"
              className="btn btn-dark"
              strength={0.24}
              maxOffset={8}
              onClick={() => onNavigate && onNavigate('projects')}
            >
              <span>View My Work</span>
              <span className="fx-btn-arrow" aria-hidden="true">→</span>
            </MagneticButton>

            {/* #17 Button to Progress + #4 Button to Tick — genuine Blob download */}
            <a
              href="resume/Lakum_Puja_Resume.html"
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleResumeDownload}
              className={`btn btn-outline-dark fx-progress-btn is-${resumeState}`}
              aria-live="polite"
            >
              {resumeState === 'loading' ? (
                <><i className="fas fa-circle-notch fa-spin" aria-hidden="true" /> Downloading…</>
              ) : resumeState === 'success' ? (
                <>
                  <svg viewBox="0 0 24 24" className="fx-tick-svg" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path className="fx-tick-path" d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  Downloaded
                </>
              ) : resumeState === 'error' ? (
                <><i className="fas fa-exclamation-triangle" aria-hidden="true" /> Retry Resume</>
              ) : (
                <>Download Resume</>
              )}
              {resumeState === 'loading' && (
                <span className="fx-btn-progress-track" aria-hidden="true">
                  <span
                    className="fx-btn-progress-fill"
                    style={{ width: '100%', transform: `scaleX(${resumeProgress})` }}
                  />
                </span>
              )}
            </a>
          </div>

          <div className="social-links">
            <a href="https://www.linkedin.com/in/puja-lakum/" target="_blank" rel="noopener noreferrer" className="social-circle" aria-label="LinkedIn">
              <i className="fab fa-linkedin-in" aria-hidden="true"></i>
            </a>
            <a href="https://github.com/puja0129" target="_blank" rel="noopener noreferrer" className="social-circle" aria-label="GitHub">
              <i className="fab fa-github" aria-hidden="true"></i>
            </a>
            <a href="mailto:techlakum9@gmail.com" className="social-circle" aria-label="Email">
              <i className="fas fa-envelope" aria-hidden="true"></i>
            </a>
          </div>

          <a
            href="#projects"
            className="hero-scroll-cue"
            onClick={() => onNavigate && onNavigate('projects')}
          >
            <span className="hero-scroll-line" aria-hidden="true" />
            <span>Scroll to explore</span>
          </a>
        </div>

        <div className="hero-image-container">
          <div className="hero-image-parallax">
            <div className="arch-frame">
              {/* #10 Curtain Reveal + #12 Skeleton Handoff */}
              <SkeletonImage
                src="images/hero_avatar.png"
                fallbackSrc="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80"
                alt="Lakum Puja"
                imgClassName="arch-img"
                curtain
                revealed
                eager
              />
            </div>

            {/* Rotating Circular Badge with subtle opposite parallax */}
            <div className="hero-badge-parallax" aria-hidden="true">
              <div className="circle-badge">
                <span className="badge-center-icon">✦</span>
                <svg viewBox="0 0 100 100" className="badge-text-svg">
                  <path id="circlePath" d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" fill="none" />
                  <text>
                    <textPath href="#circlePath">FULL STACK DEVELOPER ✦ MCA STUDENT ✦</textPath>
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
