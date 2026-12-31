import React, { useState, useRef, useEffect, useCallback, useId } from 'react';
import {
  useMagnetic,
  useSpotlightTilt,
  useScrollVar,
  usePrefersReducedMotion,
  useLocalStorageState
} from '../../hooks/useMotion';

/**
 * Magnetic Button (#16) — desktop-only pointer pull without transform clashes.
 * Uses outer magnetic wrapper; press/hover transitions happen cleanly on inner button.
 */
export const MagneticButton = React.forwardRef(function MagneticButton(
  {
    as: Tag = 'button',
    className = '',
    strength = 0.24,
    maxOffset = 8,
    children,
    ...props
  },
  forwardedRef
) {
  const magRef = useMagnetic(strength, maxOffset);

  const setRefs = useCallback(
    (node) => {
      magRef.current = node;
      if (typeof forwardedRef === 'function') forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef, magRef]
  );

  return (
    <span className="fx-magnetic-slot" ref={setRefs}>
      <Tag className={`fx-magnetic-inner ${className}`} {...props}>
        <span className="fx-magnetic-label">{children}</span>
      </Tag>
    </span>
  );
});

/**
 * CRED-style Spotlight + Velocity Tilt (#18) + Growing Card (#1) wrapper.
 * Separates 3D tilt/spotlight onto outer surface from inner lift/content layer.
 */
export const SpotlightCard = ({
  as: Tag = 'div',
  className = '',
  style,
  maxTilt = 5.5,
  velocityBoost = 1.5,
  accentColor,
  children,
  ...props
}) => {
  const tiltRef = useSpotlightTilt({ maxTilt, velocityBoost });
  const mergedStyle = accentColor
    ? { ...style, '--card-accent': accentColor }
    : style;

  return (
    <Tag
      ref={tiltRef}
      className={`fx-spotlight-card ${className}`}
      style={mergedStyle}
      {...props}
    >
      <span className="fx-spotlight-glow" aria-hidden="true" />
      <span className="fx-spotlight-border" aria-hidden="true" />
      <div className="fx-spotlight-content">{children}</div>
    </Tag>
  );
};

/**
 * Shrinking Headline (#2) — subtle scroll-driven scale as section scrolls past.
 * Never shrinks below readable size (default 0.92).
 */
export const ShrinkingHeadline = ({
  as: Tag = 'h2',
  className = '',
  style,
  children,
  ...props
}) => {
  const reduced = usePrefersReducedMotion();
  const scrollRef = useScrollVar('--hl-progress', 'section', reduced);

  return (
    <Tag
      ref={scrollRef}
      className={`fx-shrinking-headline ${className}`}
      style={style}
      {...props}
    >
      {children}
    </Tag>
  );
};

/**
 * Skeleton Handoff (#12) + Curtain Reveal (#10) for images.
 * Handles cached images (`complete`), broken primary paths (`onError` -> fallback),
 * and smooth shimmer-to-image crossfade with zero layout shift.
 */
export const SkeletonImage = ({
  src,
  fallbackSrc,
  alt,
  className = '',
  imgClassName = '',
  curtain = false,
  revealed = true,
  eager = false,
  style
}) => {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [loaded, setLoaded] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setCurrentSrc(src);
    setUsedFallback(false);
    setLoaded(false);
  }, [src]);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [currentSrc]);

  const handleLoad = () => {
    setLoaded(true);
  };

  const handleError = () => {
    if (!usedFallback && fallbackSrc && currentSrc !== fallbackSrc) {
      setUsedFallback(true);
      setCurrentSrc(fallbackSrc);
    } else {
      // Stop pulsing skeleton if even fallback fails
      setLoaded(true);
    }
  };

  return (
    <div
      className={`fx-skeleton-media ${loaded ? 'is-loaded' : 'is-loading'} ${curtain ? 'has-curtain' : ''} ${revealed ? 'is-revealed' : ''} ${className}`}
      style={style}
    >
      {!loaded && <span className="fx-skeleton-shimmer" aria-hidden="true" />}
      <img
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={`fx-skeleton-img ${imgClassName}`}
        onLoad={handleLoad}
        onError={handleError}
      />
      {curtain && <span className="fx-curtain-panel" aria-hidden="true" />}
    </div>
  );
};

/**
 * Button to Tick (#4) for genuine clipboard copy actions.
 */
export const CopyButton = ({
  text,
  label = 'Copy',
  copiedLabel = 'Copied',
  className = '',
  ariaLabel
}) => {
  const [status, setStatus] = useState('idle'); // idle | copied | error
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (!ok) throw new Error('Copy unsupported');
      }
      setStatus('copied');
    } catch {
      setStatus('error');
    }
    timerRef.current = window.setTimeout(() => setStatus('idle'), 2400);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`fx-copy-btn is-${status} ${className}`}
      aria-label={ariaLabel || `${label} ${text}`}
    >
      <span className="fx-copy-icon" aria-hidden="true">
        {status === 'copied' ? (
          <svg viewBox="0 0 24 24" className="fx-tick-svg" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path className="fx-tick-path" d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        ) : status === 'error' ? (
          <i className="fas fa-exclamation" />
        ) : (
          <i className="far fa-copy" />
        )}
      </span>
      <span className="fx-copy-text" aria-live="polite">
        {status === 'copied' ? copiedLabel : status === 'error' ? 'Failed' : label}
      </span>
    </button>
  );
};

/**
 * Hold to Confirm (#19) — accessible press-and-hold (mouse, touch, Space/Enter)
 * with continuous fill sweep, Escape/release cancellation, and confirmation tick.
 */
export const HoldToConfirmButton = ({
  onConfirm,
  duration = 900,
  idleLabel = 'Hold to Clear Draft',
  holdingLabel = 'Keep holding…',
  confirmedLabel = 'Draft Cleared',
  className = '',
  disabled = false
}) => {
  const [phase, setPhase] = useState('idle'); // idle | holding | done
  const [progress, setProgress] = useState(0);
  const rafRef = useRef(null);
  const startRef = useRef(0);
  const resetTimerRef = useRef(null);
  const holdingRef = useRef(false);

  const stopHold = useCallback((resetPhase = true) => {
    holdingRef.current = false;
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (resetPhase) {
      setPhase('idle');
      setProgress(0);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const tick = useCallback(() => {
    if (!holdingRef.current) return;
    const elapsed = performance.now() - startRef.current;
    const next = Math.min(1, elapsed / duration);
    setProgress(next);

    if (next >= 1) {
      holdingRef.current = false;
      rafRef.current = null;
      setPhase('done');
      setProgress(1);
      if (onConfirm) onConfirm();
      resetTimerRef.current = window.setTimeout(() => {
        setPhase('idle');
        setProgress(0);
      }, 1500);
      return;
    }

    rafRef.current = window.requestAnimationFrame(tick);
  }, [duration, onConfirm]);

  const startHold = useCallback(
    (e) => {
      if (disabled || phase === 'done' || holdingRef.current) return;
      if (e.type === 'pointerdown' && e.button !== 0 && e.pointerType === 'mouse') return;
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      holdingRef.current = true;
      startRef.current = performance.now();
      setPhase('holding');
      setProgress(0);
      rafRef.current = window.requestAnimationFrame(tick);
    },
    [disabled, phase, tick]
  );

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      stopHold(true);
      return;
    }
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      startHold(e);
    }
  };

  const handleKeyUp = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      if (phase === 'holding') stopHold(true);
    }
  };

  return (
    <button
      type="button"
      className={`fx-hold-btn is-${phase} ${className}`}
      style={{ '--hold-p': progress }}
      disabled={disabled}
      onPointerDown={startHold}
      onPointerUp={() => phase === 'holding' && stopHold(true)}
      onPointerLeave={() => phase === 'holding' && stopHold(true)}
      onPointerCancel={() => phase === 'holding' && stopHold(true)}
      onBlur={() => phase === 'holding' && stopHold(true)}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`${idleLabel} — press and hold for ${(duration / 1000).toFixed(1)} seconds`}
    >
      <span className="fx-hold-fill" aria-hidden="true" />
      <span className="fx-hold-content" aria-live="polite">
        {phase === 'done' ? (
          <>
            <svg viewBox="0 0 24 24" className="fx-tick-svg fx-tick-inline" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path className="fx-tick-path" d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            {confirmedLabel}
          </>
        ) : phase === 'holding' ? (
          <>
            <i className="fas fa-circle-notch fa-spin" aria-hidden="true" />
            {holdingLabel}
          </>
        ) : (
          <>
            <i className="far fa-trash-alt" aria-hidden="true" />
            {idleLabel}
          </>
        )}
      </span>
    </button>
  );
};

/**
 * Liquid Heart (#20) — personal appreciation toggle persisted locally in localStorage.
 * Honest UX: tracks only the visitor's own saved appreciation (no fake crowd counters).
 */
export const LiquidHeart = ({
  storageKey,
  label = 'Appreciate',
  activeLabel = 'Appreciated',
  compact = false,
  className = ''
}) => {
  const [liked, setLiked] = useLocalStorageState(storageKey, false);
  const [bursting, setBursting] = useState(false);
  const timerRef = useRef(null);
  const reactId = useId();
  const uid = `lh-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const toggle = (e) => {
    e.stopPropagation();
    const next = !liked;
    setLiked(next);
    if (next) {
      setBursting(false);
      window.requestAnimationFrame(() => setBursting(true));
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setBursting(false), 750);
    }
  };

  return (
    <button
      type="button"
      className={`fx-liquid-heart ${liked ? 'is-liked' : ''} ${bursting ? 'is-bursting' : ''} ${compact ? 'is-compact' : ''} ${className}`}
      aria-pressed={liked}
      aria-label={liked ? `${activeLabel} — click to remove` : label}
      onClick={toggle}
      title={liked ? activeLabel : label}
    >
      <span className="fx-heart-stage" aria-hidden="true">
        <svg viewBox="0 0 32 32" className="fx-heart-svg">
          <defs>
            <clipPath id={`lh-clip-${uid}`}>
              <path d="M16 27.6c-.4 0-.8-.1-1.1-.4C11.4 24.3 4 18.2 4 11.4 4 7.3 7.2 4 11.2 4c2.1 0 4 1 5 2.7C17.2 5 19.1 4 21.2 4 25.1 4 28 7.3 28 11.4c0 6.8-7.4 12.9-10.9 15.8-.3.3-.7.4-1.1.4z" />
            </clipPath>
          </defs>
          <path
            className="fx-heart-outline"
            d="M16 27.6c-.4 0-.8-.1-1.1-.4C11.4 24.3 4 18.2 4 11.4 4 7.3 7.2 4 11.2 4c2.1 0 4 1 5 2.7C17.2 5 19.1 4 21.2 4 25.1 4 28 7.3 28 11.4c0 6.8-7.4 12.9-10.9 15.8-.3.3-.7.4-1.1.4z"
          />
          <g clipPath={`url(#lh-clip-${uid})`}>
            <g className="fx-heart-wave">
              <path
                className="fx-heart-liquid"
                d="M-4 14 Q4 8 12 14 T28 14 T44 14 V34 H-4 Z"
              />
            </g>
          </g>
        </svg>
        <span className="fx-heart-droplets">
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </span>
      </span>
      {!compact && <span className="fx-heart-label">{liked ? activeLabel : label}</span>}
    </button>
  );
};

/**
 * Toggle Squash (#14) — segmented switch with spring squash-and-stretch pill knob.
 */
export const ToggleSquash = ({ options, value, onChange, ariaLabel, className = '' }) => {
  const [squashing, setSquashing] = useState(false);
  const timerRef = useRef(null);
  const activeIdx = Math.max(0, options.findIndex((o) => o.value === value));

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleSelect = (nextVal) => {
    if (nextVal === value) return;
    setSquashing(false);
    window.requestAnimationFrame(() => setSquashing(true));
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setSquashing(false), 420);
    onChange(nextVal);
  };

  return (
    <div
      className={`fx-toggle-squash ${squashing ? 'is-squashing' : ''} ${className}`}
      role="group"
      aria-label={ariaLabel}
      style={{ '--toggle-count': options.length, '--toggle-idx': activeIdx }}
    >
      <span className="fx-toggle-thumb" aria-hidden="true" />
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={`fx-toggle-option ${opt.value === value ? 'is-active' : ''}`}
          aria-pressed={opt.value === value}
          onClick={() => handleSelect(opt.value)}
        >
          {opt.icon && <i className={opt.icon} aria-hidden="true" />}
          <span>{opt.label}</span>
        </button>
      ))}
    </div>
  );
};

/**
 * Grey Shapes (#8) — understated palette-matched architectural background forms
 * drifting subtly with scroll parallax. Zero harsh hues or layout impact.
 */
export const AmbientShapes = ({ variant = 'default' }) => {
  const reduced = usePrefersReducedMotion();
  const ref = useScrollVar('--shape-p', 'section', reduced);

  return (
    <div
      ref={ref}
      className={`fx-ambient-shapes is-${variant}`}
      aria-hidden="true"
    >
      <span className="fx-shape fx-shape-arch" />
      <span className="fx-shape fx-shape-ring" />
      <span className="fx-shape fx-shape-pill" />
      <span className="fx-shape fx-shape-dot" />
    </div>
  );
};

/**
 * Section index eyebrow indicator for Awwwards scroll-triggered storytelling.
 */
export const SectionIndicator = ({ index, label, className = '' }) => (
  <span className={`fx-section-indicator ${className}`}>
    <span className="fx-indicator-num">{index}</span>
    <span className="fx-indicator-rule" aria-hidden="true" />
    <span className="fx-indicator-label">{label}</span>
  </span>
);
