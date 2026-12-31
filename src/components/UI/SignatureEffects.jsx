import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  usePrefersReducedMotion,
  useCanHover,
  useScrollVar
} from '../../hooks/useMotion';

/**
 * Shared hidden SVG <defs> providing lightweight monochrome turbulence filters
 * used by Paper Burn and Ink Reveal (zero external images or videos).
 */
export const SvgMotionFilters = () => (
  <svg
    width="0"
    height="0"
    style={{ position: 'absolute', pointerEvents: 'none', overflow: 'hidden' }}
    aria-hidden="true"
  >
    <defs>
      <filter id="mono-paper-burn-filter" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="3" seed="7" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="26" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="mono-ink-filter" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="2" seed="11" result="inkNoise" />
        <feDisplacementMap in="SourceGraphic" in2="inkNoise" scale="16" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
);

/**
 * 2. PAPER BURN — Irregular distressed monochrome sheet that dissolves into
 * obsidian darkness to expose the project artwork beneath. Zero orange flames.
 */
export const PaperBurnFrame = ({
  revealed = true,
  replayable = false,
  className = '',
  children
}) => {
  const [burnRun, setBurnRun] = useState(0);
  const [isActive, setIsActive] = useState(revealed);

  useEffect(() => {
    setIsActive(revealed);
  }, [revealed]);

  const replay = (e) => {
    e.stopPropagation();
    setIsActive(false);
    setBurnRun((r) => r + 1);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => setIsActive(true), 40);
    });
  };

  return (
    <div className={`sig-paper-burn ${isActive ? 'is-burned' : ''} ${className}`}>
      {children}
      {/* Irregular charred edge ring + dissolving monochrome paper sheet */}
      <span
        key={`burn-edge-${burnRun}`}
        className="sig-burn-edge"
        aria-hidden="true"
      />
      <span
        key={`burn-sheet-${burnRun}`}
        className="sig-burn-sheet"
        aria-hidden="true"
      />
      {replayable && (
        <button
          type="button"
          className="sig-micro-replay"
          onClick={replay}
          aria-label="Replay paper burn reveal"
          title="Replay Paper Burn"
        >
          <i className="fas fa-rotate-left" aria-hidden="true" /> Burn
        </button>
      )}
    </div>
  );
};

/**
 * 3. SUNSET SCROLL — Grayscale cinematic twilight evolution driven by scroll:
 * fading overhead Paper White glow, elongated shadows, layered silhouettes.
 */
export const SunsetScrollBackdrop = ({ variant = 'hero' }) => {
  const reduced = usePrefersReducedMotion();
  const ref = useScrollVar('--sunset-p', 'section', reduced);

  return (
    <div ref={ref} className={`sig-sunset-scroll is-${variant}`} aria-hidden="true">
      <div className="sig-sunset-halo" />
      <div className="sig-sunset-rays" />
      <span className="sig-sunset-ridge ridge-back" />
      <span className="sig-sunset-ridge ridge-mid" />
      <span className="sig-sunset-ridge ridge-front" />
      <div className="sig-sunset-vignette" />
    </div>
  );
};

/**
 * 4. GLASS SHUTTER — 5 translucent frosted glass camera-shutter blades
 * opening smoothly with staggered timing to reveal hero or featured visuals.
 */
export const GlassShutter = ({
  revealed = true,
  orientation = 'horizontal',
  className = '',
  children
}) => {
  const blades = [0, 1, 2, 3, 4];

  return (
    <div className={`sig-glass-shutter is-${orientation} ${revealed ? 'is-open' : ''} ${className}`}>
      {children}
      <div className="sig-shutter-blades" aria-hidden="true">
        {blades.map((idx) => (
          <span
            key={idx}
            className="sig-shutter-blade"
            style={{ '--blade-idx': idx }}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * 5. SILK PAGE — Curved fluid SVG horizon dividers & flowing transition veil.
 */
export const SilkCurveDivider = ({ flip = false, tone = 'charcoal' }) => (
  <div
    className={`sig-silk-divider ${flip ? 'is-flipped' : ''} is-${tone}`}
    aria-hidden="true"
  >
    <svg viewBox="0 0 1440 84" preserveAspectRatio="none">
      <path
        className="sig-silk-wave-back"
        d="M0,48 C240,86 480,6 760,44 C1040,82 1240,14 1440,38 L1440,84 L0,84 Z"
      />
      <path
        className="sig-silk-wave-front"
        d="M0,60 C280,18 560,84 860,46 C1120,14 1280,64 1440,52 L1440,84 L0,84 Z"
      />
    </svg>
  </div>
);

export const SilkPageVeil = ({ sweepKey }) => {
  if (!sweepKey) return null;
  return (
    <div key={sweepKey} className="sig-silk-veil" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path
          d="M0,0 Q26,50 0,100 L100,100 Q74,50 100,0 Z"
          fill="rgba(242, 240, 235, 0.08)"
        />
        <path
          d="M12,0 Q42,50 12,100 L88,100 Q58,50 88,0 Z"
          fill="rgba(189, 189, 189, 0.07)"
        />
      </svg>
    </div>
  );
};

/**
 * 6. FLASHLIGHT MODE — Cursor-following monochrome radial mask that reveals
 * hidden architectural grid lines and ghost editorial typography underneath.
 * Gracefully disables cursor tracking on touch devices.
 */
export const FlashlightLayer = ({
  text = 'CODE · ARCHITECTURE · CRAFT · SYSTEMS',
  className = ''
}) => {
  const canHover = useCanHover();
  const reduced = usePrefersReducedMotion();
  const layerRef = useRef(null);

  useEffect(() => {
    const el = layerRef.current;
    const host = el?.parentElement;
    if (!el || !host || !canHover || reduced) return undefined;

    let rafId = 0;
    let cx = -500;
    let cy = -500;

    const flush = () => {
      rafId = 0;
      el.style.setProperty('--fl-x', `${cx.toFixed(0)}px`);
      el.style.setProperty('--fl-y', `${cy.toFixed(0)}px`);
      el.style.setProperty('--fl-op', '1');
    };

    const onMove = (e) => {
      const rect = host.getBoundingClientRect();
      cx = e.clientX - rect.left;
      cy = e.clientY - rect.top;
      if (!rafId) rafId = window.requestAnimationFrame(flush);
    };

    const onLeave = () => {
      el.style.setProperty('--fl-op', '0');
    };

    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerleave', onLeave);

    return () => {
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [canHover, reduced]);

  if (!canHover || reduced) return null;

  return (
    <div ref={layerRef} className={`sig-flashlight-layer ${className}`} aria-hidden="true">
      <div className="sig-flashlight-grid" />
      <div className="sig-flashlight-words">
        <span>{text}</span>
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
};

/**
 * 7. PARTICLE TEXT — Lightweight high-DPI canvas assembling monochrome particles
 * into real typography ("PUJA"), dispersing softly on pointer sweep, and sleeping
 * automatically once settled so it never burns CPU continuously.
 * Real accessible HTML text remains rendered beneath/beside it.
 */
export const ParticleText = ({ text = 'PUJA', className = '' }) => {
  const canvasRef = useRef(null);
  const reduced = usePrefersReducedMotion();
  const canHover = useCanHover();
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    if (reduced) {
      setCanvasReady(false);
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let particles = [];
    let pointer = { x: -9999, y: -9999, active: false };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let disposed = false;

    const buildParticles = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const off = document.createElement('canvas');
      off.width = Math.round(width);
      off.height = Math.round(height);
      const octx = off.getContext('2d');
      if (!octx) return;

      const fontSize = Math.max(48, Math.min(120, Math.round(height * 0.88)));
      octx.clearRect(0, 0, off.width, off.height);
      octx.fillStyle = '#FFFFFF';
      octx.textAlign = 'left';
      octx.textBaseline = 'middle';
      octx.font = `600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
      octx.fillText(text, 6, off.height * 0.54);

      const imgData = octx.getImageData(0, 0, off.width, off.height).data;
      const gap = width < 320 ? 4 : 3.5;
      const next = [];
      const shades = ['#E8EEF4', '#E8EEF4', '#A9C0D4', '#A9C0D4', '#496781'];

      for (let y = 0; y < off.height; y += gap) {
        for (let x = 0; x < off.width; x += gap) {
          const ix = Math.floor(x);
          const iy = Math.floor(y);
          const alpha = imgData[(iy * off.width + ix) * 4 + 3];
          if (alpha > 110) {
            next.push({
              x: x + (Math.random() - 0.5) * 90,
              y: y + (Math.random() - 0.5) * 65,
              tx: x,
              ty: y,
              vx: 0,
              vy: 0,
              size: Math.random() > 0.72 ? 1.85 : 1.25,
              color: shades[Math.floor(Math.random() * shades.length)]
            });
          }
        }
      }

      particles = next;
      if (!disposed && particles.length > 0) {
        setCanvasReady(true);
        startLoop();
      }
    };

    const tick = () => {
      rafId = 0;
      if (disposed) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      let moving = false;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = p.tx - p.x;
        const dy = p.ty - p.y;
        p.vx += dx * 0.085;
        p.vy += dy * 0.085;

        if (pointer.active) {
          const pdx = p.x - pointer.x;
          const pdy = p.y - pointer.y;
          const dist = Math.hypot(pdx, pdy);
          if (dist < 62 && dist > 0.1) {
            const force = (62 - dist) / 62;
            p.vx += (pdx / dist) * force * 4.4;
            p.vy += (pdy / dist) * force * 4.4;
          }
        }

        p.vx *= 0.78;
        p.vy *= 0.78;
        p.x += p.vx;
        p.y += p.vy;

        if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25 || Math.abs(p.vx) > 0.12 || Math.abs(p.vy) > 0.12) {
          moving = true;
        }

        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      if (moving || pointer.active) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (!rafId && !disposed) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMove = (e) => {
      if (!canHover) return;
      const rect = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
      startLoop();
    };

    const onLeave = () => {
      pointer.active = false;
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) buildParticles();
      }).catch(() => {
        if (!disposed) buildParticles();
      });
    } else {
      buildParticles();
    }

    canvas.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', buildParticles, { passive: true });

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', buildParticles);
    };
  }, [text, reduced, canHover]);

  return (
    <span className={`sig-particle-text ${canvasReady ? 'has-canvas' : ''} ${className}`}>
      {/* Real accessible HTML typography always remains present */}
      <span className="sig-particle-fallback">{text}</span>
      {!reduced && (
        <canvas
          ref={canvasRef}
          className="sig-particle-canvas"
          aria-hidden="true"
        />
      )}
    </span>
  );
};

/**
 * 8. POND RIPPLE — Expanding concentric circular ripples originating from
 * pointer click/tap coordinates without heavy global page filters.
 */
export const PondRippleSurface = ({ as: Tag = 'div', className = '', children, onPointerDown, ...props }) => {
  const [ripples, setRipples] = useState([]);
  const idRef = useRef(0);
  const reduced = usePrefersReducedMotion();

  const handleDown = useCallback(
    (e) => {
      if (onPointerDown) onPointerDown(e);
      if (reduced) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const size = Math.max(rect.width, rect.height) * 1.15;
      const id = ++idRef.current;
      setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
    },
    [onPointerDown, reduced]
  );

  const removeRipple = (id) => {
    setRipples((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <Tag className={`sig-pond-surface ${className}`} onPointerDown={handleDown} {...props}>
      {children}
      <span className="sig-ripple-layer" aria-hidden="true">
        {ripples.map((r) => (
          <span
            key={r.id}
            className="sig-ripple-ring"
            style={{
              left: `${r.x}px`,
              top: `${r.y}px`,
              width: `${r.size}px`,
              height: `${r.size}px`
            }}
            onAnimationEnd={() => removeRipple(r.id)}
          />
        ))}
      </span>
    </Tag>
  );
};

/**
 * 9. PORTAL ZOOM — Expanding monochrome portal aperture triggered when
 * launching a featured project case study.
 */
export const PortalZoomOverlay = ({ portalState }) => {
  if (!portalState?.active) return null;
  return (
    <div
      key={portalState.key}
      className="sig-portal-overlay"
      style={{ '--portal-x': portalState.x, '--portal-y': portalState.y }}
      aria-hidden="true"
    >
      <span className="sig-portal-ring" />
    </div>
  );
};

/**
 * 10. INK REVEAL — Monochrome spreading ink mask for headlines and imagery.
 * Content remains 100% readable when reduced-motion is enabled.
 */
export const InkReveal = ({
  as: Tag = 'div',
  revealed = true,
  delay = 0,
  className = '',
  style,
  children,
  ...props
}) => (
  <Tag
    className={`sig-ink-reveal ${revealed ? 'is-inked' : ''} ${className}`}
    style={{ ...style, '--ink-delay': `${delay}ms` }}
    {...props}
  >
    {children}
  </Tag>
);
