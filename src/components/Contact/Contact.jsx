import React, { useState, useRef, useEffect } from 'react';
import {
  MagneticButton,
  CopyButton,
  HoldToConfirmButton,
  ShrinkingHeadline,
  AmbientShapes,
  SectionIndicator
} from '../UI/MotionPrimitives';
import { useInView, useLocalStorageState } from '../../hooks/useMotion';

const EMPTY_FORM = { name: '', email: '', subject: '', message: '' };
const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || '';

const buildMailtoHref = (data) => {
  const subject = encodeURIComponent(data.subject || 'Portfolio Inquiry');
  const body = encodeURIComponent(
    `Name: ${data.name}\nEmail: ${data.email}\n\n${data.message}`
  );
  return `mailto:lakumpuja@gmail.com?subject=${subject}&body=${body}`;
};

const Contact = () => {
  const [formData, setFormData] = useLocalStorageState('puja_contact_draft', EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [isShaking, setIsShaking] = useState(false);
  const shakeTimerRef = useRef(null);
  const [submitState, setSubmitState] = useState('idle'); // idle | loading | ready | sent | error
  const [statusMessage, setStatusMessage] = useState('');
  const [readyDraft, setReadyDraft] = useState(null);
  const [contactRef, isVisible] = useInView({ threshold: 0.12 });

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

  const hasDraft = Boolean(
    formData.name.trim() ||
    formData.email.trim() ||
    formData.subject.trim() ||
    formData.message.trim()
  );

  const handleChange = (e) => {
    const { id, value } = e.target;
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

    // Real backend POST when configured via VITE_CONTACT_ENDPOINT
    if (CONTACT_ENDPOINT) {
      setSubmitState('loading');
      setStatusMessage('');
      try {
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(formData)
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setSubmitState('sent');
        setStatusMessage('Thank you! Your message has been sent successfully.');
        setFormData(EMPTY_FORM);
        setReadyDraft(null);
      } catch {
        setSubmitState('error');
        triggerShake();
        setReadyDraft({ ...formData });
        setStatusMessage('Unable to reach the contact server right now. You can copy or send your message via email below.');
      }
      return;
    }

    // Static site fallback: honest async clipboard draft preparation + mailto launch
    const formatted = `To: lakumpuja@gmail.com\nSubject: ${formData.subject}\nFrom: ${formData.name} <${formData.email}>\n\n${formData.message}`;
    setSubmitState('loading');
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(formatted);
        setStatusMessage('No email backend is configured on this static site — your draft has been copied to the clipboard and is ready in your email app.');
      } else {
        setStatusMessage('No email backend is configured on this static site — open the pre-filled draft in your email app below.');
      }
      setReadyDraft({ ...formData });
      setSubmitState('ready');
    } catch {
      setReadyDraft({ ...formData });
      setSubmitState('ready');
      setStatusMessage('No email backend is configured on this static site — open the pre-filled draft in your email app below.');
    }
  };

  return (
    <section className="contact" id="contact" ref={contactRef}>
      <AmbientShapes variant="contact" />

      <div className="container">
        <div className={`contact-cta-card reveal ${isVisible ? 'active is-visible' : ''}`}>
          <div className="contact-grid">
            <div>
              <SectionIndicator index="06" label="Let's Create" />
              <ShrinkingHeadline
                as="h2"
                className="section-title"
                style={{ fontSize: '3.5rem', lineHeight: 1 }}
              >
                SOMETHING <span className="font-serif">AMAZING</span>
              </ShrinkingHeadline>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '2.5rem' }}>
                Have a project in mind or looking for a skilled PHP/Laravel developer? I&apos;d love to hear about it.
              </p>

              <div style={{ marginBottom: '1.75rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--accent-olive)', display: 'block' }}>
                  Email
                </span>
                <div className="fx-contact-meta-row">
                  <a
                    href="mailto:lakumpuja@gmail.com"
                    className="fx-drawn-link"
                    style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)' }}
                  >
                    lakumpuja@gmail.com
                  </a>
                  {/* #4 Button to Tick */}
                  <CopyButton
                    text="lakumpuja@gmail.com"
                    label="Copy"
                    copiedLabel="Copied"
                    ariaLabel="Copy email address lakumpuja@gmail.com"
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--accent-olive)', display: 'block' }}>
                  Location
                </span>
                <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Gujarat, India
                </span>
              </div>
            </div>

            {/* Contact Form with #6 Soft Shake, #17 Button to Progress, #19 Hold to Confirm */}
            <div>
              <form
                id="contact-form"
                noValidate
                onSubmit={handleSubmit}
              >
                <div className={`form-group ${errors.name && isShaking ? 'fx-soft-shake' : ''}`}>
                  <label htmlFor="name" className="form-label">Your Name</label>
                  <input
                    type="text"
                    id="name"
                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                    placeholder="Jane Doe"
                    value={formData.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    required
                  />
                  {errors.name && (
                    <span className="form-error" id="name-error" style={{ display: 'block' }} role="alert">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className={`form-group ${errors.email && isShaking ? 'fx-soft-shake' : ''}`}>
                  <label htmlFor="email" className="form-label">Your Email</label>
                  <input
                    type="email"
                    id="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    placeholder="jane@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    required
                  />
                  {errors.email && (
                    <span className="form-error" id="email-error" style={{ display: 'block' }} role="alert">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className={`form-group ${errors.subject && isShaking ? 'fx-soft-shake' : ''}`}>
                  <label htmlFor="subject" className="form-label">Subject</label>
                  <input
                    type="text"
                    id="subject"
                    className={`form-control ${errors.subject ? 'is-invalid' : ''}`}
                    placeholder="Project Inquiry / Job Opportunity"
                    value={formData.subject}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? 'subject-error' : undefined}
                    required
                  />
                  {errors.subject && (
                    <span className="form-error" id="subject-error" style={{ display: 'block' }} role="alert">
                      {errors.subject}
                    </span>
                  )}
                </div>

                <div className={`form-group ${errors.message && isShaking ? 'fx-soft-shake' : ''}`}>
                  <label htmlFor="message" className="form-label">Message</label>
                  <textarea
                    id="message"
                    className={`form-control ${errors.message ? 'is-invalid' : ''}`}
                    placeholder="Tell me about your project..."
                    value={formData.message}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'message-error' : undefined}
                    required
                  />
                  {errors.message && (
                    <span className="form-error" id="message-error" style={{ display: 'block' }} role="alert">
                      {errors.message}
                    </span>
                  )}
                </div>

                <div className="fx-form-action-row">
                  <MagneticButton
                    type="submit"
                    className={`btn btn-dark fx-progress-btn is-${submitState === 'ready' || submitState === 'sent' ? 'success' : submitState}`}
                    disabled={submitState === 'loading'}
                    strength={0.18}
                    maxOffset={6}
                  >
                    {submitState === 'loading' ? (
                      <><i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i> {CONTACT_ENDPOINT ? 'Sending…' : 'Preparing…'}</>
                    ) : submitState === 'sent' ? (
                      <>
                        <svg viewBox="0 0 24 24" className="fx-tick-svg" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path className="fx-tick-path" d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                        Message Sent
                      </>
                    ) : submitState === 'ready' ? (
                      <>
                        <svg viewBox="0 0 24 24" className="fx-tick-svg" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path className="fx-tick-path" d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                        Draft Ready
                      </>
                    ) : submitState === 'error' ? (
                      <><i className="fas fa-rotate-right" aria-hidden="true"></i> Retry Send</>
                    ) : (
                      <>
                        <span>{CONTACT_ENDPOINT ? 'Get in Touch' : 'Prepare Email Draft'}</span>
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
                      idleLabel="Hold to Clear Draft"
                      holdingLabel="Keep holding…"
                      confirmedLabel="Draft Cleared"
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
                        <span>Open in Email App</span>
                        <span className="fx-btn-arrow" aria-hidden="true">→</span>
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
        </div>
      </div>
    </section>
  );
};

export default Contact;
