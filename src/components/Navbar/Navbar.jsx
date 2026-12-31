import React, { useState, useEffect, useRef } from 'react';
import {
  MagneticButton,
  CopyButton,
  HoldToConfirmButton
} from '../UI/MotionPrimitives';
import {
  useSlidingIndicator,
  useLocalStorageState,
  captureTriggerOrigin
} from '../../hooks/useMotion';

const NAV_ITEMS = [
  { id: 'projects', label: 'Work', href: '#projects' },
  { id: 'blueprint', label: 'Blueprint', href: '#blueprint' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'experience', label: 'Journey', href: '#experience' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'contact', label: 'Contact', href: '#contact', opensModal: true }
];

const EMPTY_FORM = { name: '', email: '', subject: '', message: '' };
const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || '';

const buildMailtoHref = (data) => {
  const subject = encodeURIComponent(data.subject || 'Portfolio Inquiry');
  const body = encodeURIComponent(
    `Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`
  );
  return `mailto:lakumpooja808@gmail.com?subject=${subject}&body=${body}`;
};

const Navbar = ({ onNavigate, onOpenCommandPalette, reducedPref, onToggleMotion }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [hoveredNav, setHoveredNav] = useState(null);

  // Origin-Aware Contact Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalOrigin, setModalOrigin] = useState({ x: '50%', y: '50%' });
  const triggerRef = useRef(null);
  const closeBtnRef = useRef(null);

  const [formData, setFormData] = useLocalStorageState('puja_header_inquiry_draft', EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [isShaking, setIsShaking] = useState(false);
  const shakeTimerRef = useRef(null);
  const [submitState, setSubmitState] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [readyDraft, setReadyDraft] = useState(null);

  const hasDraft = Boolean(
    formData.name.trim() ||
    formData.email.trim() ||
    formData.subject.trim() ||
    formData.message.trim()
  );

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const triggerShake = () => {
    setIsShaking(false);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      shakeTimerRef.current = window.setTimeout(() => setIsShaking(false), 480);
    });
  };

  // Sliding underline indicator (#7 Tab Glide)
  const glideTarget = hoveredNav || activeSection || '';
  const { containerRef: navListRef, registerItem, indicator } = useSlidingIndicator(glideTarget, [isScrolled]);

  useEffect(() => {
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const scrollY = window.scrollY;
        setIsScrolled(scrollY > 40);

        const sections = document.querySelectorAll('section[id]');
        let currentSection = '';
        sections.forEach((section) => {
          const sectionTop = section.offsetTop - 150;
          const sectionHeight = section.offsetHeight;
          if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
            currentSection = section.getAttribute('id');
          }
        });
        setActiveSection(currentSection);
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
    if (!isModalOpen && !isMenuOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isModalOpen) {
          setIsModalOpen(false);
          if (triggerRef.current) triggerRef.current.focus();
        } else if (isMenuOpen) {
          setIsMenuOpen(false);
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    if (isModalOpen && closeBtnRef.current) {
      closeBtnRef.current.focus();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isModalOpen, isMenuOpen]);

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);

  const openModal = (e) => {
    if (e) {
      e.preventDefault();
      triggerRef.current = e.currentTarget;
      setModalOrigin(captureTriggerOrigin(e));
    }
    setSubmitState('idle');
    setStatusMessage('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
      triggerRef.current.focus();
    }
  };

  const handleNavClick = (item, e) => {
    closeMenu();
    if (item.opensModal) {
      openModal(e);
      return;
    }
    if (onNavigate) onNavigate(item.id);
  };

  const handleChange = (e) => {
    const id = e.target.id.replace('header-', '');
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [id]: value }));
    if (errors[id]) {
      setErrors((prev) => ({ ...prev, [id]: '' }));
    }
    if (submitState === 'error' || submitState === 'ready' || submitState === 'sent') {
      setSubmitState('idle');
      setStatusMessage('');
    }
  };

  const handleClearDraft = () => {
    setFormData(EMPTY_FORM);
    setErrors({});
    setReadyDraft(null);
    setSubmitState('idle');
    setStatusMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Please enter your name';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.subject.trim()) newErrors.subject = 'Please enter a subject';
    if (!formData.message.trim()) newErrors.message = 'Please enter your message';

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      triggerShake();
      setSubmitState('idle');
      return;
    }

    if (CONTACT_ENDPOINT) {
      setSubmitState('loading');
      setStatusMessage('');
      try {
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(formData)
        });
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        setSubmitState('sent');
        setStatusMessage('Your message was submitted successfully.');
        setFormData(EMPTY_FORM);
        setReadyDraft(null);
      } catch {
        setSubmitState('error');
        triggerShake();
        setStatusMessage('Could not reach the message server. You can copy or send it via email below.');
        setReadyDraft({ ...formData });
      }
      return;
    }

    const formatted = `To: lakumpooja808@gmail.com\nSubject: ${formData.subject}\nFrom: ${formData.name} <${formData.email}>\n\n${formData.message}`;
    setSubmitState('loading');
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(formatted);
        setStatusMessage('No email backend is configured yet — your inquiry draft has been copied to your clipboard and is ready for your email app.');
      } else {
        setStatusMessage('No email backend is configured yet — open the pre-filled draft in your email app below.');
      }
      setReadyDraft({ ...formData });
      setSubmitState('ready');
    } catch {
      setReadyDraft({ ...formData });
      setSubmitState('ready');
      setStatusMessage('No email backend is configured yet — open the pre-filled draft in your email app below.');
    }
  };

  return (
    <>
      <header className={`navbar ${isScrolled ? 'scrolled' : ''}`} id="navbar">
        <div className="container nav-container">
          <a
            href="#hero"
            className="nav-logo"
            onClick={() => {
              closeMenu();
              if (onNavigate) onNavigate('hero');
            }}
          >
            <span className="logo-symbol">PL</span>
            <span>PUJA LAKUM</span>
          </a>

          <nav aria-label="Primary navigation" className="nav-menu-desktop-wrap" ref={navListRef}>
            <ul
              className={`nav-menu ${isMenuOpen ? 'active' : ''}`}
              id="nav-menu"
              onMouseLeave={() => setHoveredNav(null)}
            >
              {NAV_ITEMS.map((item, idx) => (
                <li key={item.id} style={{ '--nav-idx': idx }}>
                  <a
                    ref={registerItem(item.id)}
                    href={item.href}
                    className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
                    onMouseEnter={() => setHoveredNav(item.id)}
                    onFocus={() => setHoveredNav(item.id)}
                    onBlur={() => setHoveredNav(null)}
                    onClick={(e) => handleNavClick(item, e)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            {/* #7 Tab Glide shared underline */}
            <span
              className="fx-tab-glide-bar"
              aria-hidden="true"
              style={{
                width: `${indicator.w}px`,
                transform: `translate3d(${indicator.x}px, 0, 0)`,
                opacity: indicator.visible ? 1 : 0
              }}
            />
          </nav>

          <div className="nav-actions-wrap">
            <button
              type="button"
              className="nav-cmd-btn"
              onClick={onOpenCommandPalette}
              aria-label="Open command palette (Ctrl+K)"
              title="Command Palette (Ctrl+K)"
            >
              <i className="fas fa-terminal" aria-hidden="true" />
              <span className="nav-cmd-label">⌘K</span>
            </button>

            <button
              type="button"
              className={`nav-motion-btn ${reducedPref ? 'is-reduced' : ''}`}
              onClick={onToggleMotion}
              aria-pressed={reducedPref}
              title={reducedPref ? 'Enable animations' : 'Reduce animations'}
              aria-label={reducedPref ? 'Enable animations' : 'Reduce animations'}
            >
              <i className={`fas ${reducedPref ? 'fa-pause' : 'fa-wand-magic-sparkles'}`} aria-hidden="true" />
            </button>

            <span className="nav-talk-slot">
              <MagneticButton
                type="button"
                onClick={openModal}
                className="btn btn-dark btn-sm"
                strength={0.22}
                maxOffset={6}
              >
                <span>Let&apos;s Talk</span>
                <span className="fx-btn-arrow" aria-hidden="true">→</span>
              </MagneticButton>
            </span>

            <button
              type="button"
              className="hamburger"
              id="hamburger"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMenuOpen}
              aria-controls="nav-menu"
              onClick={toggleMenu}
            >
              <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'}`} aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </header>

      {/* Compact #15 Origin-Aware Quick Inquiry Modal */}
      <div
        className={`fx-modal-backdrop ${isModalOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="header-modal-title"
        aria-hidden={!isModalOpen}
        onClick={closeModal}
      >
        <div
          className="fx-modal-panel"
          style={{ '--modal-ox': modalOrigin.x, '--modal-oy': modalOrigin.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            ref={closeBtnRef}
            type="button"
            className="fx-modal-close"
            onClick={closeModal}
            aria-label="Close contact dialog"
          >
            <i className="fas fa-times" aria-hidden="true"></i>
          </button>

          <h3 id="header-modal-title" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            Get in Touch
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.65rem', marginBottom: '1rem', fontSize: '0.88rem', color: 'var(--atelier-bidwell)' }}>
            <a href="mailto:lakumpooja808@gmail.com" className="fx-drawn-link" style={{ color: 'var(--atelier-cloud)', fontWeight: 600 }}>
              lakumpooja808@gmail.com
            </a>
            <CopyButton text="lakumpooja808@gmail.com" label="Copy" copiedLabel="Copied" />
          </div>

          <form id="header-contact-form" noValidate onSubmit={handleSubmit}>
            <div className="fx-modal-two-col">
              <div className={`form-group ${errors.name && isShaking ? 'fx-soft-shake' : ''}`} style={{ marginBottom: '0.7rem' }}>
                <label htmlFor="header-name" className="form-label">Your Name</label>
                <input
                  type="text"
                  id="header-name"
                  name="name"
                  autoComplete="name"
                  className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                  style={{ padding: '0.68rem 0.9rem' }}
                  placeholder="Jane Doe"
                  value={formData.name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'header-name-error' : undefined}
                  required
                />
                {errors.name && (
                  <span id="header-name-error" className="form-error" style={{ display: 'block' }} role="alert">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className={`form-group ${errors.email && isShaking ? 'fx-soft-shake' : ''}`} style={{ marginBottom: '0.7rem' }}>
                <label htmlFor="header-email" className="form-label">Your Email</label>
                <input
                  type="email"
                  id="header-email"
                  name="email"
                  autoComplete="email"
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  style={{ padding: '0.68rem 0.9rem' }}
                  placeholder="jane@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'header-email-error' : undefined}
                  required
                />
                {errors.email && (
                  <span id="header-email-error" className="form-error" style={{ display: 'block' }} role="alert">
                    {errors.email}
                  </span>
                )}
              </div>
            </div>

            <div className={`form-group ${errors.subject && isShaking ? 'fx-soft-shake' : ''}`} style={{ marginBottom: '0.7rem' }}>
              <label htmlFor="header-subject" className="form-label">Subject</label>
              <input
                type="text"
                id="header-subject"
                name="subject"
                autoComplete="off"
                className={`form-control ${errors.subject ? 'is-invalid' : ''}`}
                style={{ padding: '0.68rem 0.9rem' }}
                placeholder="Project Inquiry"
                value={formData.subject}
                onChange={handleChange}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? 'header-subject-error' : undefined}
                required
              />
              {errors.subject && (
                <span id="header-subject-error" className="form-error" style={{ display: 'block' }} role="alert">
                  {errors.subject}
                </span>
              )}
            </div>

            <div className={`form-group ${errors.message && isShaking ? 'fx-soft-shake' : ''}`} style={{ marginBottom: '1rem' }}>
              <label htmlFor="header-message" className="form-label">Message</label>
              <textarea
                id="header-message"
                name="message"
                autoComplete="off"
                className={`form-control ${errors.message ? 'is-invalid' : ''}`}
                style={{ minHeight: '78px', padding: '0.68rem 0.9rem' }}
                placeholder="Tell me about your project..."
                value={formData.message}
                onChange={handleChange}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'header-message-error' : undefined}
                required
              />
              {errors.message && (
                <span id="header-message-error" className="form-error" style={{ display: 'block' }} role="alert">
                  {errors.message}
                </span>
              )}
            </div>

            <div className="fx-form-action-row">
              <MagneticButton
                type="submit"
                className={`btn btn-dark fx-progress-btn is-${submitState === 'ready' || submitState === 'sent' ? 'success' : submitState}`}
                disabled={submitState === 'loading'}
                strength={0.16}
                maxOffset={5}
              >
                {submitState === 'loading' ? (
                  <><i className="fas fa-circle-notch fa-spin" aria-hidden="true" /> {CONTACT_ENDPOINT ? 'Sending…' : 'Preparing…'}</>
                ) : submitState === 'sent' ? (
                  <>
                    <svg viewBox="0 0 24 24" className="fx-tick-svg" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path className="fx-tick-path" d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                    Sent
                  </>
                ) : submitState === 'ready' ? (
                  <>
                    <svg viewBox="0 0 24 24" className="fx-tick-svg" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path className="fx-tick-path" d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                    Draft Ready
                  </>
                ) : submitState === 'error' ? (
                  <><i className="fas fa-rotate-right" aria-hidden="true" /> Retry Send</>
                ) : (
                  <>
                    <span>{CONTACT_ENDPOINT ? 'Send Message' : 'Prepare Email Draft'}</span>
                    <span className="fx-btn-arrow" aria-hidden="true">→</span>
                  </>
                )}
                {submitState === 'loading' && (
                  <span className="fx-btn-progress-track" aria-hidden="true">
                    <span className="fx-btn-progress-fill is-indeterminate" />
                  </span>
                )}
              </MagneticButton>

              {hasDraft && (
                <HoldToConfirmButton
                  onConfirm={handleClearDraft}
                  idleLabel="Hold to Clear"
                  holdingLabel="Keep holding…"
                  confirmedLabel="Cleared"
                />
              )}
            </div>
          </form>

          {statusMessage && (
            <div className="fx-draft-notice" role="status" aria-live="polite">
              <p style={{ margin: 0 }}>{statusMessage}</p>
              {readyDraft && (
                <div className="fx-draft-actions">
                  <a href={buildMailtoHref(readyDraft)} className="btn btn-dark btn-sm">
                    Open in Email App →
                  </a>
                  <CopyButton
                    text={`Subject: ${readyDraft.subject}\nFrom: ${readyDraft.name} <${readyDraft.email}>\n\n${readyDraft.message}`}
                    label="Copy Draft"
                    copiedLabel="Copied"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Navbar;
