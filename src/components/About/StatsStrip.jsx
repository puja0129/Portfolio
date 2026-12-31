import React from 'react';
import { useInView } from '../../hooks/useMotion';

const STATS_ITEMS = [
  { value: '15+', label: 'Projects Completed' },
  { value: '12+', label: 'Tech Stack Mastered' },
  { value: '1+', label: 'PHP Developer Intern' },
  { value: '100+', label: 'Academic Excellence' }
];

const StatsStrip = () => {
  const [stripRef, isVisible] = useInView({ threshold: 0.2 });

  return (
    <div
      ref={stripRef}
      className={`stats-strip ${isVisible ? 'is-visible' : ''}`}
    >
      <div className="container stats-strip-grid">
        {STATS_ITEMS.map((item, idx) => (
          <div
            key={item.label}
            className="stats-strip-item"
            style={{ '--stat-idx': idx }}
          >
            {/* Figures preserved verbatim without synthetic count-up animations */}
            <span className="stats-number">{item.value}</span>
            <span className="stats-label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatsStrip;
