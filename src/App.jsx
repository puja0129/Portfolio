import React, { useState, useEffect, useRef, useCallback } from 'react';
import ScrollProgress from './components/UI/ScrollProgress';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import StatsStrip from './components/About/StatsStrip';
import Projects from './components/Projects/Projects';
import LivingBlueprint from './components/Blueprint/LivingBlueprint';
import About from './components/About/About';
import Process from './components/About/Process';
import Experience from './components/Experience/Experience';
import Services from './components/Services/Services';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';
import CommandPalette from './components/UI/CommandPalette';
import {
  SvgMotionFilters,
  SilkCurveDivider,
  SilkPageVeil
} from './components/UI/SignatureEffects';
import { MagneticButton, LiquidHeart } from './components/UI/MotionPrimitives';
import { useInView, useLocalStorageState } from './hooks/useMotion';

function App() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [externalProject, setExternalProject] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [reducedPref, setReducedPref] = useLocalStorageState('puja_motion_reduced', false);
  const [testimonialRef, testimonialVisible] = useInView({ threshold: 0.2 });
  const sweepTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    if (reducedPref) document.documentElement.dataset.motion = 'reduced';
    else delete document.documentElement.dataset.motion;
  }, [reducedPref]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const shouldShow = window.scrollY > 400;
        setShowBackToTop((prev) => (prev === shouldShow ? prev : shouldShow));
      });
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (sweepTimerRef.current) window.clearTimeout(sweepTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 2600);
  }, []);

  // 5. SILK PAGE veil sweep on section jumps (#9 Page Slide)
  const triggerSilkSlide = useCallback(() => {
    if (document.documentElement.dataset.motion === 'reduced') return;
    setSweepKey((k) => k + 1);
    if (sweepTimerRef.current) window.clearTimeout(sweepTimerRef.current);
    sweepTimerRef.current = window.setTimeout(() => setSweepKey(0), 760);
  }, []);

  const navigateToSection = useCallback((sectionId) => {
    triggerSilkSlide();
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: reducedPref ? 'auto' : 'smooth', block: 'start' });
  }, [triggerSilkSlide, reducedPref]);

  const openProjectCaseStudy = useCallback((project) => {
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: reducedPref ? 'auto' : 'smooth', block: 'start' });
    setExternalProject(project);
  }, [reducedPref]);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText('lakumpooja808@gmail.com');
      showToast('Copied lakumpooja808@gmail.com');
    } catch {
      showToast('Email: lakumpooja808@gmail.com');
    }
  }, [showToast]);

  const scrollToTop = () => {
    triggerSilkSlide();
    window.scrollTo({ top: 0, behavior: reducedPref ? 'auto' : 'smooth' });
  };

  return (
    <>
      <SvgMotionFilters />
      <ScrollProgress />
      <SilkPageVeil sweepKey={sweepKey} />

      <Navbar
        onNavigate={triggerSilkSlide}
        onOpenCommandPalette={() => setCmdOpen(true)}
        reducedPref={reducedPref}
        onToggleMotion={() => setReducedPref((prev) => !prev)}
      />

      <main>
        <Hero onNavigate={triggerSilkSlide} />

        <StatsStrip />

        <SilkCurveDivider tone="obsidian" />

        <Projects
          externalProject={externalProject}
          onClearExternalProject={() => setExternalProject(null)}
        />

        <SilkCurveDivider tone="charcoal" />

        <LivingBlueprint onOpenProject={openProjectCaseStudy} />

        <SilkCurveDivider tone="obsidian" />

        <About />

        <SilkCurveDivider tone="charcoal" />

        <Process />

        <SilkCurveDivider tone="obsidian" />

        <Experience />

        <SilkCurveDivider tone="charcoal" />

        <Services />

        <SilkCurveDivider tone="obsidian" />

        {/* Testimonials Band */}
        <section className="testimonials-section" ref={testimonialRef}>
          <div className={`container text-center reveal ${testimonialVisible ? 'active is-visible' : ''}`}>
            <div className="quote-icon" aria-hidden="true">“</div>
            <p className="quote-text">
              Puja Lakum is an exceptional developer who truly understands software architecture and clean code. The CRM and Laravel systems delivered exceeded all expectations in speed, reliability, and security.
            </p>
            <div className="quote-author" style={{ marginBottom: '1.8rem' }}>
              — PROJECT SUPERVISOR &amp; TECH LEAD
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <LiquidHeart
                storageKey="puja_appreciated_portfolio"
                label="Appreciate Portfolio"
                activeLabel="Appreciated"
              />
            </div>
          </div>
        </section>

        <Contact />
      </main>

      <Footer />

      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onNavigate={navigateToSection}
        onOpenProject={openProjectCaseStudy}
        onCopyEmail={handleCopyEmail}
        onToggleMotion={() => setReducedPref((prev) => !prev)}
        reducedMotion={reducedPref}
      />

      <div
        className={`toast ${toastMsg ? 'show' : ''}`}
        role="status"
        aria-live="polite"
        style={{
          background: 'var(--mono-paper)',
          color: 'var(--mono-obsidian)',
          border: '1px solid var(--mono-silver)',
          zIndex: 100002
        }}
      >
        <i className="fas fa-check-circle" aria-hidden="true" />
        <span className="toast-text">{toastMsg}</span>
      </div>

      <div
        style={{
          position: 'fixed',
          bottom: '2.2rem',
          right: '2.2rem',
          zIndex: 9999,
          opacity: showBackToTop ? 1 : 0,
          pointerEvents: showBackToTop ? 'auto' : 'none',
          transform: showBackToTop ? 'translate3d(0, 0, 0) scale(1)' : 'translate3d(0, 14px, 0) scale(0.9)',
          transition: 'opacity 0.35s ease, transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)'
        }}
      >
        <MagneticButton
          id="back-to-top"
          className={showBackToTop ? 'visible' : ''}
          style={{ position: 'static', opacity: 1, pointerEvents: 'auto' }}
          onClick={scrollToTop}
          aria-label="Back to top"
          strength={0.3}
          maxOffset={7}
        >
          <i className="fas fa-chevron-up" aria-hidden="true"></i>
        </MagneticButton>
      </div>
    </>
  );
}

export default App;
