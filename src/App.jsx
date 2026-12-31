import React, { useState, useEffect, useRef, useCallback } from 'react';
import ScrollProgress from './components/UI/ScrollProgress';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import StatsStrip from './components/About/StatsStrip';
import Projects from './components/Projects/Projects';
import About from './components/About/About';
import Process from './components/About/Process';
import Experience from './components/Experience/Experience';
import Services from './components/Services/Services';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';
import { MagneticButton, LiquidHeart } from './components/UI/MotionPrimitives';
import { useInView } from './hooks/useMotion';

function App() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);
  const [testimonialRef, testimonialVisible] = useInView({ threshold: 0.2 });
  const sweepTimerRef = useRef(null);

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
    };
  }, []);

  // Subtle Page Slide (#9) sweep cue on navbar section jumps
  const triggerPageSlide = useCallback(() => {
    if (document.documentElement.dataset.motion === 'reduced') return;
    setSweepKey((k) => k + 1);
    if (sweepTimerRef.current) window.clearTimeout(sweepTimerRef.current);
    sweepTimerRef.current = window.setTimeout(() => setSweepKey(0), 680);
  }, []);

  const scrollToTop = () => {
    triggerPageSlide();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <ScrollProgress />
      {sweepKey > 0 && (
        <div
          key={sweepKey}
          className="fx-route-wipe is-sweeping"
          aria-hidden="true"
        />
      )}

      <Navbar onNavigate={triggerPageSlide} />

      <main>
        <Hero onNavigate={triggerPageSlide} />

        <StatsStrip />

        <Projects />

        <About />

        <Process />

        <Experience />

        <Services />

        {/* Testimonials Section */}
        <section className="testimonials-section" ref={testimonialRef}>
          <div className={`container text-center reveal ${testimonialVisible ? 'active is-visible' : ''}`}>
            <div className="quote-icon" aria-hidden="true">“</div>
            <p className="quote-text">
              Lakum Puja is an exceptional developer who truly understands software architecture and clean code. The CRM and Laravel systems delivered exceeded all expectations in speed, reliability, and security.
            </p>
            <div className="quote-author" style={{ marginBottom: '1.8rem' }}>
              — PROJECT SUPERVISOR & TECH LEAD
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

      {/* Back to Top Button with Magnetic Pull */}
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
