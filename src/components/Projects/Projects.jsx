import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { PROJECTS_DATA } from '../../data/projects';
import {
  MagneticButton,
  SpotlightCard,
  ShrinkingHeadline,
  SkeletonImage,
  LiquidHeart,
  ToggleSquash,
  AmbientShapes,
  SectionIndicator
} from '../UI/MotionPrimitives';
import {
  useInView,
  useSlidingIndicator,
  captureTriggerOrigin
} from '../../hooks/useMotion';

const FILTER_OPTIONS = [
  { key: 'all', label: 'All Projects' },
  { key: 'laravel', label: 'PHP & Laravel' },
  { key: 'web-apps', label: 'Web Apps' },
  { key: 'systems', label: 'Management Systems' }
];

const VIEW_OPTIONS = [
  { value: 'showcase', label: 'Showcase', icon: 'fas fa-layer-group' },
  { value: 'grid', label: 'Grid', icon: 'fas fa-th-large' }
];

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80';
const CAROUSEL_GAP_PX = 24;

function getPerView() {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth <= 768) return 1;
  if (window.innerWidth <= 1024) return 2;
  return 3;
}

const Projects = () => {
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('showcase');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [perView, setPerView] = useState(getPerView);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Origin-Aware Modal State + Page Slide direction
  const [selectedProject, setSelectedProject] = useState(null);
  const [modalOrigin, setModalOrigin] = useState({ x: '50%', y: '50%' });
  const [slideDir, setSlideDir] = useState('');
  const [modalAnimKey, setModalAnimKey] = useState(0);
  const modalTriggerRef = useRef(null);
  const modalCloseRef = useRef(null);

  // Genuine GitHub Repo Metadata (Skeleton Handoff #12)
  const [ghState, setGhState] = useState({ status: 'idle', data: null });

  const [sectionRef, isVisible] = useInView({ threshold: 0.08 });
  const viewportRef = useRef(null);
  const searchInputRef = useRef(null);
  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    deltaX: 0,
    moved: false
  });
  const suppressClickRef = useRef(false);

  const { containerRef: tabsRef, registerItem: registerTab, indicator: tabIndicator } = useSlidingIndicator(filter, [viewMode]);

  // Track responsive slides-per-view (3 desktop / 2 tablet / 1 mobile)
  useEffect(() => {
    const onResize = () => setPerView(getPerView());
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROJECTS_DATA.filter((project) => {
      const catMatch = filter === 'all' || project.category === filter;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [
        project.title,
        project.description,
        ...(project.tech || []),
        ...(project.features || [])
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [filter, searchQuery]);

  const maxIndex = Math.max(0, filteredProjects.length - perView);

  // Clamp carousel index when filter/search/viewport changes
  useEffect(() => {
    setActiveIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const resetCarouselToStart = useCallback(() => {
    setActiveIndex(0);
    setDragOffset(0);
  }, []);

  const handleFilterChange = (key) => {
    setFilter(key);
    resetCarouselToStart();
  };

  const handleSearchToggle = () => {
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => searchInputRef.current?.focus(), 140);
      } else {
        setSearchQuery('');
        resetCarouselToStart();
      }
      return next;
    });
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (searchQuery) {
        setSearchQuery('');
        resetCarouselToStart();
      } else {
        setSearchOpen(false);
      }
    }
  };

  const goToIndex = useCallback(
    (idx) => {
      setActiveIndex(Math.max(0, Math.min(maxIndex, idx)));
    },
    [maxIndex]
  );

  const handleCarouselKeyDown = (e) => {
    if (viewMode !== 'showcase') return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToIndex(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToIndex(activeIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToIndex(maxIndex);
    }
  };

  // Unified Pointer Drag / Touch Swipe handling
  const onPointerDown = (e) => {
    if (viewMode !== 'showcase' || maxIndex === 0) return;
    if (e.target.closest('button, a, input')) return;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      deltaX: 0,
      moved: false
    };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without capture support
    }
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const rawDelta = e.clientX - dragRef.current.startX;
    dragRef.current.deltaX = rawDelta;
    if (Math.abs(rawDelta) > 8) {
      dragRef.current.moved = true;
    }

    // Gentle rubber-band resistance at carousel boundaries
    const atStart = activeIndex === 0 && rawDelta > 0;
    const atEnd = activeIndex === maxIndex && rawDelta < 0;
    const damped = atStart || atEnd ? rawDelta * 0.28 : rawDelta;
    setDragOffset(damped);
  };

  const finishDrag = (e) => {
    if (!dragRef.current.active) return;
    const { deltaX, moved, pointerId } = dragRef.current;
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
    setIsDragging(false);

    if (e && pointerId != null) {
      try {
        e.currentTarget.releasePointerCapture(pointerId);
      } catch {
        // Ignore if already released
      }
    }

    const threshold = 58;
    if (deltaX <= -threshold && activeIndex < maxIndex) {
      goToIndex(activeIndex + 1);
    } else if (deltaX >= threshold && activeIndex > 0) {
      goToIndex(activeIndex - 1);
    }
    setDragOffset(0);

    if (moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
  };

  const openModal = (project, e) => {
    if (suppressClickRef.current) return;
    if (e) {
      modalTriggerRef.current = e.currentTarget;
      setModalOrigin(captureTriggerOrigin(e));
    }
    setSlideDir('');
    setModalAnimKey((k) => k + 1);
    setSelectedProject(project);
  };

  const closeModal = useCallback(() => {
    setSelectedProject(null);
    setGhState({ status: 'idle', data: null });
    if (modalTriggerRef.current && typeof modalTriggerRef.current.focus === 'function') {
      modalTriggerRef.current.focus();
    }
  }, []);

  const stepModalProject = useCallback(
    (direction) => {
      if (!selectedProject || filteredProjects.length < 2) return;
      const currentIdx = filteredProjects.findIndex((p) => p.id === selectedProject.id);
      if (currentIdx === -1) return;
      const nextIdx = (currentIdx + direction + filteredProjects.length) % filteredProjects.length;
      setSlideDir(direction > 0 ? 'next' : 'prev');
      setModalAnimKey((k) => k + 1);
      setSelectedProject(filteredProjects[nextIdx]);
    },
    [selectedProject, filteredProjects]
  );

  // Keyboard shortcuts + scroll lock inside Project Details Modal
  useEffect(() => {
    if (!selectedProject) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeModal();
      } else if (e.key === 'ArrowRight') {
        stepModalProject(1);
      } else if (e.key === 'ArrowLeft') {
        stepModalProject(-1);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    if (modalCloseRef.current) {
      modalCloseRef.current.focus();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject, closeModal, stepModalProject]);

  // Genuine GitHub API lookup for live repo metadata inside modal (Skeleton Handoff #12)
  useEffect(() => {
    if (!selectedProject?.repoSlug) {
      setGhState({ status: 'idle', data: null });
      return undefined;
    }

    const controller = new AbortController();
    setGhState({ status: 'loading', data: null });

    fetch(`https://api.github.com/repos/${selectedProject.repoSlug}`, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' }
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!controller.signal.aborted) {
          setGhState({
            status: 'ready',
            data: {
              stars: typeof json.stargazers_count === 'number' ? json.stargazers_count : null,
              language: json.language || null,
              updatedAt: json.pushed_at ? new Date(json.pushed_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : null
            }
          });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setGhState({ status: 'unavailable', data: null });
        }
      });

    return () => controller.abort();
  }, [selectedProject]);

  const progressRatio = maxIndex > 0 ? activeIndex / maxIndex : 1;
  const visibleStart = filteredProjects.length === 0 ? 0 : activeIndex + 1;
  const visibleEnd = Math.min(filteredProjects.length, activeIndex + perView);
  const trackTransform = `translate3d(calc(-${activeIndex} * ((100% + ${CAROUSEL_GAP_PX}px) / ${perView}) + ${dragOffset}px), 0, 0)`;

  const renderProjectCard = (project, idx, inCarousel = false) => {
    const inView = !inCarousel || (idx >= activeIndex && idx < activeIndex + perView);
    return (
      <div
        key={`${filter}-${project.id}`}
        className={`${inCarousel ? `fx-carousel-slide ${inView ? 'is-in-view' : ''}` : ''} fx-card-enter`}
        style={{ '--card-idx': idx % 6 }}
      >
        <SpotlightCard
          as="article"
          className="project-card"
          accentColor={project.accent}
          maxTilt={4.5}
          velocityBoost={1.2}
        >
          <div className="project-card-accent-bar" aria-hidden="true" />
          <div className="project-thumb">
            {/* #10 Curtain + #12 Skeleton Handoff */}
            <SkeletonImage
              src={project.image}
              fallbackSrc={FALLBACK_IMAGE}
              alt={project.title}
              curtain
              revealed={isVisible}
            />
            <div className="project-thumb-overlay" aria-hidden="true" />

            {project.id === 'crm-system' && (
              <span className="project-live-pill">
                <span className="project-live-dot" aria-hidden="true" />
                LIVE NOW
              </span>
            )}

            {/* Animated project monogram badge (preserves original title/branding) */}
            {project.monogram && (
              <span className="project-logo-badge" aria-hidden="true">
                {project.monogram}
              </span>
            )}

            <button
              type="button"
              className="project-arrow-btn"
              onClick={(e) => openModal(project, e)}
              aria-label={`View details for ${project.title}`}
            >
              ↗
            </button>
          </div>

          <div className="project-body">
            <h3 className="project-title">{project.title}</h3>
            <p className="project-desc">{project.description}</p>
            <div className="tech-tag-row">
              {project.tech.map((t) => (
                <span key={t} className="tech-tag">{t}</span>
              ))}
            </div>
            <div className="project-card-actions">
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline-dark btn-sm"
                style={{ flex: 1 }}
              >
                GitHub
              </a>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={(e) => openModal(project, e)}
                style={{ flex: 1 }}
              >
                Details
              </button>
              {/* #20 Liquid Heart */}
              <LiquidHeart
                storageKey={`puja_liked_${project.id}`}
                label={`Appreciate ${project.title}`}
                activeLabel={`Appreciated ${project.title}`}
                compact
              />
            </div>
          </div>
        </SpotlightCard>
      </div>
    );
  };

  return (
    <>
      <section className="projects" id="projects" ref={sectionRef}>
        <AmbientShapes variant="projects" />

        <div className="container">
          <div className={`project-header-flex reveal ${isVisible ? 'active is-visible' : ''}`}>
            <div>
              <SectionIndicator index="01" label="Selected Work ✦" />
              {/* #2 Shrinking Headline */}
              <ShrinkingHeadline as="h2" className="section-title">
                FEATURED <span className="font-serif">PROJECTS</span>
              </ShrinkingHeadline>
            </div>
            <MagneticButton
              as="a"
              href="#contact"
              className="btn btn-outline-dark btn-sm"
              strength={0.2}
              maxOffset={6}
            >
              <span>VIEW ALL WORK</span>
              <span className="fx-btn-arrow" aria-hidden="true">→</span>
            </MagneticButton>
          </div>

          <div className={`project-controls-bar reveal ${isVisible ? 'active is-visible' : ''}`}>
            {/* #13 Tab Pill Glide category filters */}
            <div
              className="fx-filter-tabs"
              role="tablist"
              aria-label="Filter projects by category"
              ref={tabsRef}
            >
              <span
                className="fx-tab-pill-glider"
                aria-hidden="true"
                style={{
                  width: `${tabIndicator.w}px`,
                  height: `${tabIndicator.h}px`,
                  transform: `translate3d(${tabIndicator.x}px, ${tabIndicator.y}px, 0)`,
                  opacity: tabIndicator.visible ? 1 : 0
                }}
              />
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  ref={registerTab(opt.key)}
                  type="button"
                  role="tab"
                  aria-selected={filter === opt.key}
                  className={`fx-filter-tab ${filter === opt.key ? 'is-active' : ''}`}
                  onClick={() => handleFilterChange(opt.key)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="project-tools-right">
              {/* #11 Search Expand */}
              <div className={`fx-search-expand ${searchOpen || searchQuery ? 'is-expanded' : ''}`}>
                <button
                  type="button"
                  className="fx-search-toggle-btn"
                  onClick={handleSearchToggle}
                  aria-label={searchOpen ? 'Close project search' : 'Search projects'}
                  aria-expanded={searchOpen}
                >
                  <i className="fas fa-search" aria-hidden="true" />
                </button>
                <input
                  ref={searchInputRef}
                  type="search"
                  className="fx-search-input"
                  value={searchQuery}
                  placeholder="Search stack or title..."
                  aria-label="Search projects by title, description, or technology"
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    resetCarouselToStart();
                  }}
                  onKeyDown={handleSearchKeyDown}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="fx-search-clear"
                    onClick={() => {
                      setSearchQuery('');
                      resetCarouselToStart();
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                  >
                    <i className="fas fa-times" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* #14 Toggle Squash — Showcase Carousel vs Grid */}
              <ToggleSquash
                options={VIEW_OPTIONS}
                value={viewMode}
                onChange={(next) => {
                  setViewMode(next);
                  resetCarouselToStart();
                }}
                ariaLabel="Switch projects layout"
              />
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="fx-empty-projects" role="status">
              <p style={{ marginBottom: '1rem', fontSize: '1rem' }}>
                No projects match &ldquo;{searchQuery}&rdquo; in this category.
              </p>
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={() => {
                  setFilter('all');
                  setSearchQuery('');
                  resetCarouselToStart();
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'showcase' ? (
            <div className="fx-carousel-shell">
              <div
                ref={viewportRef}
                className={`fx-carousel-viewport ${isDragging ? 'is-dragging' : ''}`}
                tabIndex={0}
                role="region"
                aria-roledescription="carousel"
                aria-label="Featured projects showcase"
                onKeyDown={handleCarouselKeyDown}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={finishDrag}
                onPointerCancel={finishDrag}
              >
                <div
                  className={`fx-carousel-track ${isDragging ? 'is-dragging' : ''} ${perView >= 3 && filteredProjects.length >= 3 ? 'has-stretch' : ''}`}
                  style={{
                    '--carousel-gap': `${CAROUSEL_GAP_PX}px`,
                    transform: trackTransform
                  }}
                >
                  {filteredProjects.map((project, idx) => renderProjectCard(project, idx, true))}
                </div>
              </div>

              {/* Visible carousel navigation controls */}
              <div className="fx-carousel-controls">
                <div className="fx-carousel-meta">
                  <span className="fx-carousel-count" aria-live="polite">
                    {String(visibleStart).padStart(2, '0')}–{String(visibleEnd).padStart(2, '0')} / {String(filteredProjects.length).padStart(2, '0')}
                  </span>
                  <div className="fx-carousel-progress" aria-hidden="true">
                    <span
                      className="fx-carousel-progress-fill"
                      style={{ transform: `scaleX(${Math.max(0.18, progressRatio)})` }}
                    />
                  </div>
                  {maxIndex > 0 && (
                    <div className="fx-carousel-dots" role="group" aria-label="Slide positions">
                      {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className={`fx-carousel-dot ${idx === activeIndex ? 'is-active' : ''}`}
                          onClick={() => goToIndex(idx)}
                          aria-label={`Show projects starting at position ${idx + 1}`}
                          aria-current={idx === activeIndex ? 'true' : undefined}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="fx-carousel-arrows">
                  <MagneticButton
                    type="button"
                    className="fx-nav-circle-btn"
                    onClick={() => goToIndex(activeIndex - 1)}
                    disabled={activeIndex === 0}
                    aria-label="Previous projects"
                    strength={0.22}
                    maxOffset={5}
                  >
                    <i className="fas fa-arrow-left" aria-hidden="true" />
                  </MagneticButton>
                  <MagneticButton
                    type="button"
                    className="fx-nav-circle-btn"
                    onClick={() => goToIndex(activeIndex + 1)}
                    disabled={activeIndex >= maxIndex}
                    aria-label="Next projects"
                    strength={0.22}
                    maxOffset={5}
                  >
                    <i className="fas fa-arrow-right" aria-hidden="true" />
                  </MagneticButton>
                </div>
              </div>
            </div>
          ) : (
            <div className="projects-grid">
              {filteredProjects.map((project, idx) => renderProjectCard(project, idx, false))}
            </div>
          )}
        </div>
      </section>

      {/* #15 Origin-Aware Project Details Modal + #9 Page Slide + #12 Skeleton Handoff */}
      <div
        className={`fx-modal-backdrop ${selectedProject ? 'is-open' : ''}`}
        id="project-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        aria-hidden={!selectedProject}
        onClick={closeModal}
      >
        <div
          className="fx-modal-panel is-wide"
          style={{
            '--modal-ox': modalOrigin.x,
            '--modal-oy': modalOrigin.y,
            '--card-accent': selectedProject?.accent || 'var(--bg-dark-accent)'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            ref={modalCloseRef}
            type="button"
            className="fx-modal-close"
            onClick={closeModal}
            aria-label="Close project details"
          >
            <i className="fas fa-times" aria-hidden="true"></i>
          </button>

          {selectedProject && (
            <div
              key={`${selectedProject.id}-${modalAnimKey}`}
              className={`fx-modal-slide-body ${slideDir === 'next' ? 'is-slide-next' : slideDir === 'prev' ? 'is-slide-prev' : ''}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.6rem', paddingRight: '3rem' }}>
                {selectedProject.monogram && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.28rem 0.65rem',
                      borderRadius: '8px',
                      background: selectedProject.accent || 'var(--bg-dark-accent)',
                      color: 'var(--text-light)',
                      fontFamily: 'var(--font-code)',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      letterSpacing: '1px'
                    }}
                  >
                    {selectedProject.monogram}
                  </span>
                )}
                <h3 id="project-modal-title" className="modal-title" style={{ marginBottom: 0 }}>
                  {selectedProject.title}
                </h3>
              </div>

              {/* #12 Skeleton Handoff for real GitHub metadata */}
              <div className="fx-gh-meta-row" aria-live="polite">
                {ghState.status === 'loading' && (
                  <>
                    <span className="fx-gh-skeleton-pill" aria-hidden="true" />
                    <span className="fx-gh-skeleton-pill" aria-hidden="true" />
                    <span className="fx-gh-skeleton-pill" aria-hidden="true" />
                  </>
                )}
                {ghState.status === 'ready' && ghState.data && (
                  <>
                    {ghState.data.language && (
                      <span className="fx-gh-pill">
                        <i className="fas fa-code" aria-hidden="true" />
                        {ghState.data.language}
                      </span>
                    )}
                    {ghState.data.stars !== null && (
                      <span className="fx-gh-pill">
                        <i className="far fa-star" aria-hidden="true" />
                        {ghState.data.stars} {ghState.data.stars === 1 ? 'Star' : 'Stars'}
                      </span>
                    )}
                    {ghState.data.updatedAt && (
                      <span className="fx-gh-pill">
                        <i className="far fa-clock" aria-hidden="true" />
                        Updated {ghState.data.updatedAt}
                      </span>
                    )}
                  </>
                )}
              </div>

              <div className="modal-image" style={{ padding: 0, overflow: 'hidden' }}>
                <SkeletonImage
                  src={selectedProject.image}
                  fallbackSrc={FALLBACK_IMAGE}
                  alt={selectedProject.title}
                  eager
                />
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginBottom: '1.5rem' }}>
                {selectedProject.description}
              </p>

              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ color: 'var(--bg-dark-accent)', marginBottom: '0.8rem', fontFamily: 'var(--font-serif)', fontSize: '1.4rem' }}>
                  Key Features &amp; Architecture:
                </h4>
                <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-muted)' }}>
                  {selectedProject.features.map((feature, idx) => (
                    <li key={idx} style={{ marginBottom: '0.35rem' }}>{feature}</li>
                  ))}
                </ul>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ color: 'var(--bg-dark-accent)', marginBottom: '0.6rem', fontFamily: 'var(--font-serif)', fontSize: '1.4rem' }}>
                  Technologies Used:
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {selectedProject.tech.map((t) => (
                    <span key={t} className="tech-tag">{t}</span>
                  ))}
                </div>
              </div>

              <div className="fx-modal-nav-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <a
                    href={selectedProject.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-dark btn-sm"
                  >
                    <span>View GitHub Repository</span>
                    <span className="fx-btn-arrow" aria-hidden="true">→</span>
                  </a>
                  <LiquidHeart
                    storageKey={`puja_liked_${selectedProject.id}`}
                    label="Appreciate"
                    activeLabel="Appreciated"
                  />
                </div>

                {filteredProjects.length > 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="fx-nav-circle-btn"
                      onClick={() => stepModalProject(-1)}
                      aria-label="Previous project"
                    >
                      <i className="fas fa-arrow-left" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="fx-nav-circle-btn"
                      onClick={() => stepModalProject(1)}
                      aria-label="Next project"
                    >
                      <i className="fas fa-arrow-right" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Projects;
