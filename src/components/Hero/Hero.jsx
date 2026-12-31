import React, { useState, useEffect, useRef } from 'react';
import {
  MagneticButton,
  SkeletonImage,
  ShrinkingHeadline,
  AmbientShapes
} from '../UI/MotionPrimitives';
import {
  SunsetScrollBackdrop,
  FlashlightLayer,
  ParticleText,
  GlassShutter,
  InkReveal,
  PondRippleSurface
} from '../UI/SignatureEffects';
import { PLMonogram } from '../UI/PLMonogram';
import { useScrollVar, usePrefersReducedMotion, useSpotlightTilt } from '../../hooks/useMotion';

const HERO_TITLES = [
  'PHP & Laravel Backend Developer',
  'CRM & Business Software Engineer',
  'REST API & MySQL Developer',
  'MCA Student · GTU (2025–2027)'
];

const PORTRAIT_URL = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80';

const Hero = ({ onNavigate }) => {
  const [typingText, setTypingText] = useState('');
  const [resumeState, setResumeState] = useState('idle');
  const [resumeProgress, setResumeProgress] = useState(0);
  const [shutterOpen, setShutterOpen] = useState(false);
  const resetTimerRef = useRef(null);

  const reduced = usePrefersReducedMotion();
  const parallaxRef = useScrollVar('--hero-p', 'section', reduced);
  const portraitSpotRef = useSpotlightTilt({ maxTilt: 2.5, velocityBoost: 0.6 });

  useEffect(() => {
    const t = window.setTimeout(() => setShutterOpen(true), 120);
    return () => window.clearTimeout(t);
  }, []);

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

  const handleResumeDownload = async (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (resumeState === 'loading') return;

    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    setResumeState('loading');
    setResumeProgress(0.18);

    try {
      const response = await fetch('resume/Lakum_Puja_Resume.html');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setResumeProgress(0.66);
      const blob = await response.blob();
      setResumeProgress(0.96);

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Puja_Lakum_Resume.html';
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
      resetTimerRef.current = window.setTimeout(() => setResumeState('idle'), 3200);
    }
  };

  return (
    <section className="hero" id="hero" ref={parallaxRef}>
      <SunsetScrollBackdrop variant="hero" />
      <div className="hero-light-trails" aria-hidden="true">
        <span className="hero-trail trail-top" />
        <span className="hero-trail trail-mid" />
        <span className="hero-trail trail-bottom" />
      </div>
      <FlashlightLayer text="PUJA LAKUM · PHP · LARAVEL · MYSQL" />
      <AmbientShapes variant="hero" />

      <div className="container hero-grid">
        <div className="hero-text-content">
          <div className="hero-editorial-meta">
            <PLMonogram size={42} label="Puja Lakum PL monogram" />
            <span className="hero-status-pill liquid-glass-chip">
              <span className="hero-status-dot" aria-hidden="true" />
              Open to Opportunities
            </span>
            <span>Ahmedabad, Gujarat, India</span>
          </div>

          <span className="hero-greeting">Full Stack Developer</span>

          <ShrinkingHeadline as="h1" className="hero-name" aria-label="Puja Lakum">
            <span className="hero-name-word-mask">
              <span className="hero-name-word" style={{ '--word-delay': '0.1s' }}>
                <ParticleText text="PUJA" />
              </span>
            </span>
            <br />
            <span className="hero-name-indent">
              <InkReveal as="span" revealed delay={180} style={{ display: 'inline-block' }}>
                <span className="hero-name-sweep">LAKUM</span>
              </InkReveal>
            </span>
          </ShrinkingHeadline>

          <div className="hero-editorial-rule" aria-hidden="true" />

          <span className="hero-title-tag" style={{ textTransform: 'none', letterSpacing: '0.02em', fontSize: '1.15rem', fontWeight: 600, color: 'var(--mono-paper)' }}>
            <span className="fx-drawn-accent">
              Full Stack Developer building practical web applications and business software.
              <svg className="fx-drawn-underline-svg" viewBox="0 0 260 12" preserveAspectRatio="none" aria-hidden="true">
                <path className="fx-drawn-underline-path" d="M2 8 Q130 2 258 7" />
              </svg>
            </span>
          </span>

          <div className="typing-container" aria-live="off" style={{ marginTop: '1.15rem' }}>
            Focus: <span className="typing-text" id="typing-text" style={{ borderRight: 'none' }}>{typingText}</span>
            <span
              className="cursor"
              aria-hidden="true"
              style={{
                display: 'inline-block',
                height: '1.15em',
                verticalAlign: 'text-bottom',
                borderRight: '2px solid var(--mono-paper)',
                marginLeft: '3px',
                animation: reduced ? 'none' : 'blink 1s step-end infinite'
              }}
            />
          </div>

          <p className="hero-bio" style={{ fontSize: '0.92rem', fontFamily: 'var(--font-code)', color: 'var(--mono-silver)', letterSpacing: '0.04em', lineHeight: 1.8 }}>
            PHP · Laravel · MySQL · Backend Development · CRM &amp; Business Applications · REST APIs · Technical SEO · AI Automation
          </p>

          <div className="hero-actions">
            <MagneticButton
              as="a"
              href="#projects"
              className="btn btn-dark"
              strength={0.24}
              maxOffset={8}
              onClick={() => onNavigate && onNavigate('projects')}
            >
              <span>Explore Projects</span>
              <span className="fx-btn-arrow" aria-hidden="true">→</span>
            </MagneticButton>

            <a
              href="#contact"
              className="btn btn-outline-dark"
              onClick={() => onNavigate && onNavigate('contact')}
            >
              Contact Me
            </a>

            <a
              href="resume/Lakum_Puja_Resume.html"
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleResumeDownload}
              className={`btn btn-outline-dark btn-sm fx-progress-btn is-${resumeState}`}
              aria-live="polite"
            >
              {resumeState === 'loading' ? (
                <><i className="fas fa-circle-notch fa-spin" aria-hidden="true" /> Saving…</>
              ) : resumeState === 'success' ? (
                <>
                  <svg viewBox="0 0 24 24" className="fx-tick-svg" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path className="fx-tick-path" d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  Saved
                </>
              ) : resumeState === 'error' ? (
                <>Retry Resume</>
              ) : (
                <>Resume</>
              )}
              {resumeState === 'loading' && (
                <span className="fx-btn-progress-track" aria-hidden="true">
                  <span className="fx-btn-progress-fill" style={{ width: '100%', transform: `scaleX(${resumeProgress})` }} />
                </span>
              )}
            </a>
          </div>

          <div className="social-links">
            <a href="https://www.linkedin.com/in/puja-lakum" target="_blank" rel="noopener noreferrer" className="social-circle" aria-label="LinkedIn profile of Puja Lakum">
              <i className="fab fa-linkedin-in" aria-hidden="true"></i>
            </a>
            <a href="https://github.com/puja0129" target="_blank" rel="noopener noreferrer" className="social-circle" aria-label="GitHub profile of Puja Lakum">
              <i className="fab fa-github" aria-hidden="true"></i>
            </a>
            <a href="mailto:lakumpooja808@gmail.com" className="social-circle" aria-label="Email Puja Lakum at lakumpooja808@gmail.com">
              <i className="fas fa-envelope" aria-hidden="true"></i>
            </a>
          </div>

          <div className="hero-microcopy">
            FULL-TIME · FREELANCE · PROJECT-BASED · PRESS CTRL+K TO NAVIGATE
          </div>
        </div>

        <div className="hero-image-container">
          <div className="hero-image-parallax">
            <div className="hero-3d-composition">
              {/* Restrained Steel-Blue light source behind layered 3D geometry */}
              <div className="hero-violet-orb" aria-hidden="true" />
              <div className="hero-prism-frame is-back" aria-hidden="true" />
              <div className="hero-prism-frame is-front" aria-hidden="true" />

              <PondRippleSurface className="hero-portrait-stage fx-spotlight-card" ref={portraitSpotRef}>
                <div className="arch-frame">
                  <GlassShutter revealed={shutterOpen} orientation="horizontal">
                    <SkeletonImage
                      src={PORTRAIT_URL}
                      alt="Puja Lakum"
                      imgClassName="arch-img"
                      eager
                    />
                  </GlassShutter>
                </div>
              </PondRippleSurface>

              <span className="hero-floating-chip" aria-hidden="true">
                PHP · Laravel · MySQL
              </span>
            </div>

            <div className="hero-badge-parallax" aria-hidden="true">
              <div className="circle-badge liquid-glass-chip">
                <span className="badge-center-icon">✦</span>
                <svg viewBox="0 0 100 100" className="badge-text-svg">
                  <defs>
                    <path id="circlePath" d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" />
                  </defs>
                  <text textLength="226" lengthAdjust="spacing">
                    <textPath href="#circlePath" startOffset="0%">FULL STACK DEV · MCA · PL · </textPath>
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
