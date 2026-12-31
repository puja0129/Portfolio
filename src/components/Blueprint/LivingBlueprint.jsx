import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { PROJECTS_DATA } from '../../data/projects';
import { SCHEMA_MODELS, SAMPLE_API_ENDPOINTS, CODE_SNIPPETS } from '../../data/playground';
import {
  ShrinkingHeadline,
  SectionIndicator,
  ToggleSquash,
  CopyButton,
  AmbientShapes
} from '../UI/MotionPrimitives';
import { useInView } from '../../hooks/useMotion';

// Canonical technology normalizer so nodes strictly reflect real PROJECTS_DATA entries
function normalizeTech(raw) {
  if (/^PHP/i.test(raw)) return 'PHP';
  if (/^(JavaScript|Vanilla JS)/i.test(raw)) return 'JavaScript';
  return raw;
}

const STUDIO_MODES = [
  { value: 'blueprint', label: 'Skill Map', icon: 'fas fa-project-diagram' },
  { value: 'schema', label: 'Schema ER', icon: 'fas fa-database' },
  { value: 'api', label: 'Sample API', icon: 'fas fa-code' }
];

const SCHEMA_KEYS = [
  { value: 'crm', label: 'CRM' },
  { value: 'hotel', label: 'Hotel' },
  { value: 'qpds', label: 'QPDS' }
];

const LivingBlueprint = ({ onOpenProject }) => {
  const [sectionRef, isVisible] = useInView({ threshold: 0.1 });
  const [mode, setMode] = useState('blueprint');

  // Living Code Blueprint state (derived directly from PROJECTS_DATA!)
  const [selectedTech, setSelectedTech] = useState('Laravel');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [edgePaths, setEdgePaths] = useState([]);
  const constellationRef = useRef(null);
  const techRefs = useRef(new Map());
  const projRefs = useRef(new Map());

  // Schema ER state
  const [schemaKey, setSchemaKey] = useState('crm');
  const [selectedTableId, setSelectedTableId] = useState('leads');

  // Local Sample API Inspector state
  const [apiId, setApiId] = useState(SAMPLE_API_ENDPOINTS[0].id);
  const [apiExecuted, setApiExecuted] = useState(true);
  const [snippetId, setSnippetId] = useState(CODE_SNIPPETS[0].id);

  // Derive graph strictly from real PROJECTS_DATA tech arrays
  const { techNodes, edges } = useMemo(() => {
    const counts = new Map();
    const linkList = [];
    PROJECTS_DATA.forEach((proj) => {
      const seen = new Set();
      (proj.tech || []).forEach((raw) => {
        const tech = normalizeTech(raw);
        if (seen.has(tech)) return;
        seen.add(tech);
        counts.set(tech, (counts.get(tech) || 0) + 1);
        linkList.push({ tech, projectId: proj.id });
      });
    });

    const sortedTechs = Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    return { techNodes: sortedTechs, edges: linkList };
  }, []);

  const activeEdges = useMemo(() => {
    return edges.filter((e) => {
      if (selectedProjectId) return e.projectId === selectedProjectId;
      if (selectedTech) return e.tech === selectedTech;
      return false;
    });
  }, [edges, selectedTech, selectedProjectId]);

  const highlightedProjects = useMemo(
    () => new Set(activeEdges.map((e) => e.projectId)),
    [activeEdges]
  );

  const highlightedTechs = useMemo(
    () => new Set(activeEdges.map((e) => e.tech)),
    [activeEdges]
  );

  const measureEdges = useCallback(() => {
    const svgBox = constellationRef.current?.querySelector('.bp-lines-col');
    if (!svgBox || mode !== 'blueprint') return;
    const baseRect = svgBox.getBoundingClientRect();
    if (baseRect.width < 10) {
      setEdgePaths([]);
      return;
    }

    const computed = edges.map((edge) => {
      const tEl = techRefs.current.get(edge.tech);
      const pEl = projRefs.current.get(edge.projectId);
      if (!tEl || !pEl) return null;
      const tRect = tEl.getBoundingClientRect();
      const pRect = pEl.getBoundingClientRect();
      const x1 = 0;
      const y1 = tRect.top + tRect.height / 2 - baseRect.top;
      const x2 = baseRect.width;
      const y2 = pRect.top + pRect.height / 2 - baseRect.top;
      const c1 = baseRect.width * 0.48;
      const c2 = baseRect.width * 0.52;
      return {
        key: `${edge.tech}__${edge.projectId}`,
        tech: edge.tech,
        projectId: edge.projectId,
        d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1.toFixed(1)} ${y1.toFixed(1)}, ${c2.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`
      };
    }).filter(Boolean);

    setEdgePaths(computed);
  }, [edges, mode]);

  useEffect(() => {
    measureEdges();
    window.addEventListener('resize', measureEdges, { passive: true });
    const t = window.setTimeout(measureEdges, 180);
    return () => {
      window.removeEventListener('resize', measureEdges);
      window.clearTimeout(t);
    };
  }, [measureEdges, isVisible]);

  const activeSchema = SCHEMA_MODELS[schemaKey];
  const selectedTable = activeSchema.tables.find((t) => t.id === selectedTableId) || activeSchema.tables[0];
  const relatedTableIds = useMemo(() => {
    const rel = new Set();
    activeSchema.relations.forEach((r) => {
      if (r.from === selectedTable.id) rel.add(r.to);
      if (r.to === selectedTable.id) rel.add(r.from);
    });
    return rel;
  }, [activeSchema, selectedTable]);

  const activeApi = SAMPLE_API_ENDPOINTS.find((a) => a.id === apiId) || SAMPLE_API_ENDPOINTS[0];
  const activeSnippet = CODE_SNIPPETS.find((s) => s.id === snippetId) || CODE_SNIPPETS[0];

  const activeProjectObj = selectedProjectId
    ? PROJECTS_DATA.find((p) => p.id === selectedProjectId)
    : null;

  return (
    <section className="blueprint-section" id="blueprint" ref={sectionRef}>
      <AmbientShapes variant="process" />

      <div className="container">
        <div className={`reveal ${isVisible ? 'active is-visible' : ''}`}>
          <SectionIndicator index="02" label="Interactive Workbench" />
          <ShrinkingHeadline as="h2" className="section-title">
            LIVING CODE <span className="font-serif">BLUEPRINT</span>
          </ShrinkingHeadline>
          <p className="section-description" style={{ marginLeft: 0 }}>
            Real technology-to-project connections derived directly from the portfolio dataset, paired with representative MySQL schemas and local sample API examples.
          </p>
        </div>

        <div className={`bp-frame reveal ${isVisible ? 'active is-visible' : ''}`} style={{ transitionDelay: '100ms' }}>
          <div className="bp-toolbar">
            <ToggleSquash
              options={STUDIO_MODES}
              value={mode}
              onChange={(next) => setMode(next)}
              ariaLabel="Switch blueprint workbench mode"
            />
            <span className="bp-note-badge">
              {mode === 'blueprint'
                ? 'Derived from actual project stack data'
                : mode === 'schema'
                  ? 'Representative MySQL ER schemas'
                  : 'Local sample data · Not a live API'}
            </span>
          </div>

          {/* MODE 1: Living Code Blueprint Constellation */}
          {mode === 'blueprint' && (
            <div ref={constellationRef}>
              <div className="bp-constellation">
                <div>
                  <span className="bp-col-title">Technologies ({techNodes.length})</span>
                  <div className="bp-node-list" role="group" aria-label="Filter blueprint by technology">
                    {techNodes.map((node) => {
                      const isActive = selectedTech === node.name && !selectedProjectId;
                      const isRelated = highlightedTechs.has(node.name);
                      const isDimmed = (selectedTech || selectedProjectId) && !isRelated;
                      return (
                        <button
                          key={node.name}
                          ref={(el) => {
                            if (el) techRefs.current.set(node.name, el);
                            else techRefs.current.delete(node.name);
                          }}
                          type="button"
                          className={`bp-node-btn ${isActive || isRelated ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                          aria-pressed={isActive}
                          onMouseEnter={() => {
                            setSelectedProjectId(null);
                            setSelectedTech(node.name);
                          }}
                          onFocus={() => {
                            setSelectedProjectId(null);
                            setSelectedTech(node.name);
                          }}
                          onClick={() => {
                            setSelectedProjectId(null);
                            setSelectedTech(node.name);
                          }}
                        >
                          <span>{node.name}</span>
                          <span className="bp-node-meta">{node.count} {node.count === 1 ? 'project' : 'projects'}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Animated connecting SVG bezier lines */}
                <div className="bp-lines-col" aria-hidden="true">
                  <svg className="bp-lines-svg">
                    {edgePaths.map((edge) => {
                      const isHi = selectedProjectId
                        ? edge.projectId === selectedProjectId
                        : edge.tech === selectedTech;
                      return (
                        <path
                          key={`${edge.key}-${selectedProjectId || selectedTech}`}
                          d={edge.d}
                          className={`bp-edge ${isHi ? 'is-highlighted' : 'is-dimmed'}`}
                        />
                      );
                    })}
                  </svg>
                </div>

                <div>
                  <span className="bp-col-title">Projects ({PROJECTS_DATA.length})</span>
                  <div className="bp-node-list" role="group" aria-label="Highlight technologies used by project">
                    {PROJECTS_DATA.map((proj, idx) => {
                      const isActive = selectedProjectId === proj.id;
                      const isRelated = highlightedProjects.has(proj.id);
                      const isDimmed = (selectedTech || selectedProjectId) && !isRelated;
                      return (
                        <button
                          key={proj.id}
                          ref={(el) => {
                            if (el) projRefs.current.set(proj.id, el);
                            else projRefs.current.delete(proj.id);
                          }}
                          type="button"
                          className={`bp-node-btn is-project ${isActive || isRelated ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                          aria-pressed={isActive}
                          onMouseEnter={() => {
                            setSelectedTech(null);
                            setSelectedProjectId(proj.id);
                          }}
                          onFocus={() => {
                            setSelectedTech(null);
                            setSelectedProjectId(proj.id);
                          }}
                          onClick={() => {
                            setSelectedTech(null);
                            setSelectedProjectId(proj.id);
                          }}
                        >
                          <span>{proj.title}</span>
                          <span className="bp-node-meta">0{idx + 1}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Accessible text summary + direct Case Study jump */}
              <div className="bp-summary-bar" aria-live="polite">
                <div>
                  {activeProjectObj ? (
                    <>
                      <strong style={{ color: 'var(--atelier-cloud)' }}>{activeProjectObj.title}:</strong>{' '}
                      {activeProjectObj.tech.join(' · ')}
                    </>
                  ) : (
                    <>
                      <strong style={{ color: 'var(--atelier-cloud)' }}>{selectedTech}</strong> appears in{' '}
                      {highlightedProjects.size} documented {highlightedProjects.size === 1 ? 'project' : 'projects'}:{' '}
                      {PROJECTS_DATA.filter((p) => highlightedProjects.has(p.id)).map((p) => p.monogram).join(', ')}
                    </>
                  )}
                </div>
                {activeProjectObj && onOpenProject && (
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={() => onOpenProject(activeProjectObj)}
                  >
                    Open Case Study →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* MODE 2: Interactive Database Relationship Visualizer */}
          {mode === 'schema' && (
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', marginBottom: '0.2rem', color: 'var(--atelier-cloud)' }}>
                    {activeSchema.name} Schema
                  </h3>
                  <p style={{ margin: 0, color: 'var(--atelier-bidwell)', fontSize: '0.9rem' }}>
                    {activeSchema.subtitle}
                  </p>
                </div>
                <ToggleSquash
                  options={SCHEMA_KEYS}
                  value={schemaKey}
                  onChange={(next) => {
                    setSchemaKey(next);
                    setSelectedTableId(SCHEMA_MODELS[next].tables[0].id);
                  }}
                  ariaLabel="Choose database schema model"
                />
              </div>

              <div className="er-grid">
                {activeSchema.tables.map((table) => {
                  const isSel = table.id === selectedTable.id;
                  const isRel = relatedTableIds.has(table.id);
                  return (
                    <button
                      key={table.id}
                      type="button"
                      className={`er-table-card ${isSel ? 'is-selected' : isRel ? 'is-related' : 'is-dimmed'}`}
                      onClick={() => setSelectedTableId(table.id)}
                      aria-pressed={isSel}
                    >
                      <div className="er-table-head">
                        <span>{table.name}</span>
                        <span style={{ fontSize: '0.62rem', color: 'var(--atelier-bidwell)' }}>
                          {isSel ? 'SELECTED' : isRel ? 'LINKED' : 'TABLE'}
                        </span>
                      </div>
                      {table.columns.map((col) => (
                        <div key={col.name} className="er-col-row">
                          <span>
                            {col.name}
                            {col.key && <span className="er-key-badge">{col.key}</span>}
                          </span>
                          <span style={{ color: 'var(--atelier-shady)' }}>{col.type}</span>
                        </div>
                      ))}
                    </button>
                  );
                })}
              </div>

              <div className="bp-summary-bar" aria-live="polite">
                <div>
                  <strong style={{ color: 'var(--atelier-cloud)', fontFamily: 'var(--font-code)' }}>{selectedTable.name}</strong> — {selectedTable.note}
                </div>
                <span style={{ fontFamily: 'var(--font-code)', fontSize: '0.72rem', color: 'var(--atelier-shady)' }}>
                  {activeSchema.relations
                    .filter((r) => r.from === selectedTable.id || r.to === selectedTable.id)
                    .map((r) => `${r.from} ${r.label} ${r.to}`)
                    .join(' · ')}
                </span>
              </div>
            </div>
          )}

          {/* MODE 3: Local Sample API Request/Response + Laravel Snippet Viewer */}
          {mode === 'api' && (
            <div className="api-grid">
              <div>
                <span className="bp-col-title">Sample Endpoints (Local Only)</span>
                {SAMPLE_API_ENDPOINTS.map((ep) => (
                  <button
                    key={ep.id}
                    type="button"
                    className={`api-endpoint-btn ${apiId === ep.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setApiId(ep.id);
                      setApiExecuted(true);
                    }}
                  >
                    <span style={{ display: 'block', marginBottom: '0.3rem', fontFamily: 'var(--font-code)', fontSize: '0.76rem' }}>
                      <span className="api-method">{ep.method}</span>
                      <span>{ep.path}</span>
                    </span>
                    <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--atelier-bidwell)' }}>
                      {ep.summary}
                    </span>
                  </button>
                ))}

                <div style={{ marginTop: '1.25rem' }}>
                  <span className="bp-col-title">Laravel Pattern Viewer</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.75rem' }}>
                    {CODE_SNIPPETS.map((sn) => (
                      <button
                        key={sn.id}
                        type="button"
                        className={`cs-tab-btn ${snippetId === sn.id ? 'is-active' : ''}`}
                        onClick={() => setSnippetId(sn.id)}
                      >
                        {sn.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="cs-code-box">
                  <div className="cs-code-header">
                    <span>{activeApi.method} {activeApi.path} · {activeApi.status}</span>
                    <button
                      type="button"
                      className="fx-copy-btn"
                      onClick={() => setApiExecuted(true)}
                    >
                      Inspect
                    </button>
                  </div>
                  <div style={{ padding: '0.65rem 1rem', borderBottom: '1px solid rgba(171,185,182,0.12)', fontFamily: 'var(--font-code)', fontSize: '0.7rem', color: 'var(--atelier-shady)' }}>
                    Middleware: {activeApi.middleware}
                  </div>
                  {apiExecuted && (
                    <pre className="cs-code-pre">
                      <code>{JSON.stringify(activeApi.response, null, 2)}</code>
                    </pre>
                  )}
                </div>

                <div className="cs-code-box">
                  <div className="cs-code-header">
                    <span>{activeSnippet.title} · {activeSnippet.stack}</span>
                    <CopyButton text={activeSnippet.code} label="Copy" copiedLabel="Copied" />
                  </div>
                  <pre className="cs-code-pre"><code>{activeSnippet.code}</code></pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default LivingBlueprint;
