import React, { useState, useEffect, useRef, useMemo } from 'react';
import { PROJECTS_DATA } from '../../data/projects';

const CommandPalette = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenProject,
  onCopyEmail,
  onToggleMotion,
  reducedMotion
}) => {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const allCommands = useMemo(() => {
    const navCmds = [
      { id: 'nav-hero', group: 'Navigate', label: 'Hero — The Digital Atelier', hint: '#hero', icon: 'fas fa-compass', action: () => onNavigate('hero') },
      { id: 'nav-projects', group: 'Navigate', label: 'Project Exhibition', hint: '#projects', icon: 'fas fa-layer-group', action: () => onNavigate('projects') },
      { id: 'nav-blueprint', group: 'Navigate', label: 'Living Code Blueprint', hint: '#blueprint', icon: 'fas fa-project-diagram', action: () => onNavigate('blueprint') },
      { id: 'nav-about', group: 'Navigate', label: 'About & Tech Stack', hint: '#about', icon: 'fas fa-user', action: () => onNavigate('about') },
      { id: 'nav-process', group: 'Navigate', label: 'Engineering Process', hint: '#process', icon: 'fas fa-stream', action: () => onNavigate('process') },
      { id: 'nav-experience', group: 'Navigate', label: 'Experience & Education Timeline', hint: '#experience', icon: 'fas fa-history', action: () => onNavigate('experience') },
      { id: 'nav-services', group: 'Navigate', label: 'Services', hint: '#services', icon: 'fas fa-briefcase', action: () => onNavigate('services') },
      { id: 'nav-contact', group: 'Navigate', label: 'Contact', hint: '#contact', icon: 'fas fa-envelope', action: () => onNavigate('contact') }
    ];

    const projectCmds = PROJECTS_DATA.map((p, idx) => ({
      id: `proj-${p.id}`,
      group: 'Case Studies',
      label: p.title,
      hint: `0${idx + 1} · ${p.monogram}`,
      icon: 'fas fa-folder-open',
      search: `${p.title} ${p.description} ${(p.tech || []).join(' ')}`,
      action: () => onOpenProject(p)
    }));

    const quickCmds = [
      { id: 'act-email', group: 'Quick Actions', label: 'Copy Email Address', hint: 'lakumpuja@gmail.com', icon: 'far fa-copy', action: onCopyEmail },
      {
        id: 'act-resume',
        group: 'Quick Actions',
        label: 'Open Resume (HTML / Print PDF)',
        hint: 'new tab',
        icon: 'far fa-file-alt',
        action: () => window.open('resume/Lakum_Puja_Resume.html', '_blank', 'noopener,noreferrer')
      },
      {
        id: 'act-motion',
        group: 'Quick Actions',
        label: reducedMotion ? 'Enable Animations' : 'Reduce Animations',
        hint: reducedMotion ? 'currently reduced' : 'currently on',
        icon: reducedMotion ? 'fas fa-play' : 'fas fa-pause',
        action: onToggleMotion
      }
    ];

    return [...navCmds, ...projectCmds, ...quickCmds];
  }, [onNavigate, onOpenProject, onCopyEmail, onToggleMotion, reducedMotion]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCommands;
    return allCommands.filter((cmd) => {
      const hay = `${cmd.label} ${cmd.group} ${cmd.hint} ${cmd.search || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [allCommands, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    setQuery('');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault();
        filtered[activeIdx].action();
        onClose();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [isOpen, filtered, activeIdx, onClose]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const activeEl = list.querySelector('[data-cmd-active="true"]');
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIdx]);

  // Group filtered commands while keeping flat index aligned
  const grouped = useMemo(() => {
    const groups = [];
    let flatIndex = 0;
    const seen = new Map();
    filtered.forEach((cmd) => {
      if (!seen.has(cmd.group)) {
        const entry = { name: cmd.group, items: [] };
        seen.set(cmd.group, entry);
        groups.push(entry);
      }
      seen.get(cmd.group).items.push({ ...cmd, flatIndex });
      flatIndex += 1;
    });
    return groups;
  }, [filtered]);

  return (
    <div
      className={`cmd-backdrop ${isOpen ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      aria-hidden={!isOpen}
      onClick={onClose}
    >
      <div className="cmd-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-input-row">
          <i className="fas fa-search" style={{ color: 'var(--atelier-shady)' }} aria-hidden="true" />
          <input
            ref={inputRef}
            id="cmd-palette-input"
            name="cmd-palette-input"
            type="text"
            className="cmd-input"
            value={query}
            autoComplete="off"
            placeholder="Jump to a section, project case study, or action..."
            aria-label="Search commands"
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd className="cmd-kbd">ESC</kbd>
        </div>

        <div className="cmd-list" ref={listRef} role="listbox" aria-label="Available commands">
          {grouped.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--atelier-shady)', fontSize: '0.9rem' }}>
              No matching commands for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            grouped.map((group) => (
              <div key={group.name}>
                <div className="cmd-group-label">{group.name}</div>
                {group.items.map((item) => {
                  const isAct = item.flatIndex === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isAct}
                      data-cmd-active={isAct ? 'true' : 'false'}
                      className={`cmd-item ${isAct ? 'is-active' : ''}`}
                      onMouseEnter={() => setActiveIdx(item.flatIndex)}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                    >
                      <span className="cmd-item-left">
                        <i className={item.icon} style={{ width: '16px', textAlign: 'center', opacity: 0.85 }} aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      <span className="cmd-item-hint">{item.hint}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="cmd-footer">
          <span>↑↓ Navigate · Enter Open</span>
          <span>Ctrl / ⌘ + K</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
