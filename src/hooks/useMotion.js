import { useState, useEffect, useRef, useCallback } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

function getMatches(query, fallback = false) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return fallback;
  }
  return window.matchMedia(query).matches;
}

/**
 * Tracks OS prefers-reduced-motion and optional user override via
 * <html data-motion="reduced">.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof document !== 'undefined' && document.documentElement.dataset.motion === 'reduced') {
      return true;
    }
    return getMatches(REDUCED_MOTION_QUERY, false);
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;

    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    const compute = () => {
      const manual = document.documentElement.dataset.motion === 'reduced';
      setReduced(manual || mq.matches);
    };

    compute();

    const onMqChange = () => compute();
    if (mq.addEventListener) {
      mq.addEventListener('change', onMqChange);
    } else if (mq.addListener) {
      mq.addListener(onMqChange);
    }

    const mo = new MutationObserver(compute);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });

    return () => {
      if (mq.removeEventListener) {
        mq.removeEventListener('change', onMqChange);
      } else if (mq.removeListener) {
        mq.removeListener(onMqChange);
      }
      mo.disconnect();
    };
  }, []);

  return reduced;
}

/**
 * Returns true only on desktop / fine-pointer devices capable of hover.
 * Prevents magnetic and cursor-spotlight effects on touch screens.
 */
export function useCanHover() {
  const [canHover, setCanHover] = useState(() => getMatches(FINE_POINTER_QUERY, false));

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;

    const mq = window.matchMedia(FINE_POINTER_QUERY);
    const onChange = (e) => setCanHover(e.matches);
    setCanHover(mq.matches);

    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    if (mq.addListener) {
      mq.addListener(onChange);
      return () => mq.removeListener(onChange);
    }
    return undefined;
  }, []);

  return canHover;
}

/**
 * IntersectionObserver reveal hook. Content never stays permanently hidden
 * if IntersectionObserver is unsupported.
 */
export function useInView(options = {}) {
  const { threshold = 0.12, rootMargin = '0px 0px -6% 0px', once = true } = options;
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return typeof IntersectionObserver !== 'function';
  });

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver !== 'function') {
      setIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.unobserve(node);
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, isVisible];
}

/**
 * Writes a normalized 0..1 scroll progress CSS variable (`--scroll-p`) directly
 * to the referenced element using requestAnimationFrame — zero React re-renders.
 *
 * mode:
 * - 'section': 0 when element top hits bottom of viewport, 1 when element bottom leaves top
 * - 'sticky':  0 when element top hits 85% viewport height, 1 when element top hits 15%
 * - 'draw':    0 when element top hits 82% viewport height, 1 when element bottom hits 55%
 */
export function useScrollVar(varName = '--scroll-p', mode = 'section', disabled = false) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    if (disabled) {
      node.style.setProperty(varName, mode === 'draw' ? '1' : '0');
      return undefined;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      let progress = 0;

      if (mode === 'sticky') {
        const start = vh * 0.85;
        const end = vh * 0.12;
        progress = (start - rect.top) / Math.max(1, start - end);
      } else if (mode === 'draw') {
        const start = vh * 0.86;
        const end = vh * 0.52;
        const total = Math.max(1, rect.height + (start - end));
        progress = (start - rect.top) / total;
      } else {
        const total = Math.max(1, vh + rect.height);
        progress = (vh - rect.top) / total;
      }

      const clamped = Math.max(0, Math.min(1, progress));
      el.style.setProperty(varName, clamped.toFixed(4));
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [varName, mode, disabled]);

  return ref;
}

/**
 * Desktop-only magnetic displacement via CSS variables (no React re-renders).
 * Apply returned ref to the outer magnetic element, and optionally style inner
 * child text with --mag-tx / --mag-ty for layered parallax depth.
 */
export function useMagnetic(strength = 0.24, maxOffset = 8) {
  const ref = useRef(null);
  const canHover = useCanHover();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !canHover || reduced) {
      if (el) {
        el.style.setProperty('--mag-x', '0px');
        el.style.setProperty('--mag-y', '0px');
        el.style.setProperty('--mag-tx', '0px');
        el.style.setProperty('--mag-ty', '0px');
      }
      return undefined;
    }

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const flush = () => {
      rafId = 0;
      el.style.setProperty('--mag-x', `${targetX.toFixed(2)}px`);
      el.style.setProperty('--mag-y', `${targetY.toFixed(2)}px`);
      el.style.setProperty('--mag-tx', `${(targetX * 0.4).toFixed(2)}px`);
      el.style.setProperty('--mag-ty', `${(targetY * 0.4).toFixed(2)}px`);
    };

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      targetX = Math.max(-maxOffset, Math.min(maxOffset, relX * strength));
      targetY = Math.max(-maxOffset, Math.min(maxOffset, relY * strength));
      el.dataset.magnetic = 'active';
      if (!rafId) rafId = window.requestAnimationFrame(flush);
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      delete el.dataset.magnetic;
      if (!rafId) rafId = window.requestAnimationFrame(flush);
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [canHover, reduced, strength, maxOffset]);

  return ref;
}

/**
 * CRED-style spotlight + restrained Velocity 3D Tilt via CSS custom properties.
 * Keeps pointer updates completely outside React state for 60fps performance.
 */
export function useSpotlightTilt({ maxTilt = 5.5, velocityBoost = 1.6 } = {}) {
  const ref = useRef(null);
  const canHover = useCanHover();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !canHover || reduced) {
      if (el) {
        el.style.setProperty('--tilt-x', '0deg');
        el.style.setProperty('--tilt-y', '0deg');
        el.style.setProperty('--spot-opacity', '0');
        el.style.setProperty('--vel-sheen', '0');
      }
      return undefined;
    }

    let rafId = 0;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let state = { rx: 0, ry: 0, sx: 50, sy: 50, op: 0, sheen: 0 };

    const flush = () => {
      rafId = 0;
      el.style.setProperty('--tilt-x', `${state.rx.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${state.ry.toFixed(2)}deg`);
      el.style.setProperty('--spot-x', `${state.sx.toFixed(1)}%`);
      el.style.setProperty('--spot-y', `${state.sy.toFixed(1)}%`);
      el.style.setProperty('--spot-opacity', state.op.toFixed(2));
      el.style.setProperty('--vel-sheen', state.sheen.toFixed(2));
    };

    const onEnter = (e) => {
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
      el.dataset.tilting = 'true';
    };

    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      const now = performance.now();
      const dt = Math.max(8, now - lastT);
      const vx = (e.clientX - lastX) / dt;
      const vy = (e.clientY - lastY) / dt;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;

      const speed = Math.min(1, Math.hypot(vx, vy) / 1.8);
      const baseRx = (0.5 - py) * 2 * maxTilt;
      const baseRy = (px - 0.5) * 2 * maxTilt;

      const velRx = Math.max(-2.2, Math.min(2.2, -vy * velocityBoost));
      const velRy = Math.max(-2.2, Math.min(2.2, vx * velocityBoost));

      state = {
        rx: Math.max(-(maxTilt + 2), Math.min(maxTilt + 2, baseRx + velRx)),
        ry: Math.max(-(maxTilt + 2), Math.min(maxTilt + 2, baseRy + velRy)),
        sx: Math.max(0, Math.min(100, px * 100)),
        sy: Math.max(0, Math.min(100, py * 100)),
        op: 1,
        sheen: speed
      };

      if (!rafId) rafId = window.requestAnimationFrame(flush);
    };

    const onLeave = () => {
      delete el.dataset.tilting;
      state = { rx: 0, ry: 0, sx: 50, sy: 50, op: 0, sheen: 0 };
      if (!rafId) rafId = window.requestAnimationFrame(flush);
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [canHover, reduced, maxTilt, velocityBoost]);

  return ref;
}

/**
 * Measures the active element inside a container and returns transform metrics
 * for smooth Tab Glide / Tab Pill Glide indicators.
 */
export function useSlidingIndicator(activeKey, deps = []) {
  const containerRef = useRef(null);
  const itemRefs = useRef(new Map());
  const [indicator, setIndicator] = useState({ x: 0, y: 0, w: 0, h: 0, visible: false });

  const registerItem = useCallback((key) => (node) => {
    if (node) {
      itemRefs.current.set(key, node);
    } else {
      itemRefs.current.delete(key);
    }
  }, []);

  const measure = useCallback(() => {
    const container = containerRef.current;
    const target = activeKey ? itemRefs.current.get(activeKey) : null;
    if (!container || !target) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const cRect = container.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    const next = {
      x: tRect.left - cRect.left + container.scrollLeft,
      y: tRect.top - cRect.top + container.scrollTop,
      w: tRect.width,
      h: tRect.height,
      visible: tRect.width > 0 && tRect.height > 0
    };

    setIndicator((prev) => {
      if (
        Math.abs(prev.x - next.x) < 0.5 &&
        Math.abs(prev.y - next.y) < 0.5 &&
        Math.abs(prev.w - next.w) < 0.5 &&
        Math.abs(prev.h - next.h) < 0.5 &&
        prev.visible === next.visible
      ) {
        return prev;
      }
      return next;
    });
  }, [activeKey]);

  useEffect(() => {
    measure();
    const container = containerRef.current;
    if (!container) return undefined;

    let ro;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(measure);
      ro.observe(container);
    }

    window.addEventListener('resize', measure, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measure, ...deps]);

  return { containerRef, registerItem, indicator, measure };
}

/**
 * Safe localStorage-backed state for personal preferences (Liquid Heart,
 * saved inquiry drafts, reduced-motion toggle).
 */
export function useLocalStorageState(key, initialValue) {
  const [value, setValue] = useState(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const raw = window.localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage quota or privacy mode; silently ignore.
    }
  }, [key, value]);

  return [value, setValue];
}

/**
 * Computes CSS transform-origin coordinates relative to viewport center or
 * modal container from a trigger click event or DOM element.
 */
export function captureTriggerOrigin(eventOrEl) {
  if (typeof window === 'undefined') return { x: '50%', y: '50%' };
  const el = eventOrEl?.currentTarget || eventOrEl;
  if (!el || typeof el.getBoundingClientRect !== 'function') {
    return { x: '50%', y: '50%' };
  }
  const rect = el.getBoundingClientRect();
  const cx = Math.max(0, Math.min(window.innerWidth, rect.left + rect.width / 2));
  const cy = Math.max(0, Math.min(window.innerHeight, rect.top + rect.height / 2));
  return {
    x: `${Math.round(cx)}px`,
    y: `${Math.round(cy)}px`
  };
}
