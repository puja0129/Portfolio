import React from 'react';
import { useInView } from '../../hooks/useMotion';

const PROFILE_HIGHLIGHTS = [
  { value: '3 Roles', label: 'Aug 2025 – Present' },
  { value: 'MCA · IT', label: 'GTU (2025 – 2027)' },
  { value: 'PHP · Laravel', label: 'Core Backend Stack' },
  { value: 'Available', label: 'Full-Time & Freelance' }
];

const StatsStrip = () => {
  const [stripRef, isVisible] = useInView({ threshold: 0.2 });

  return (
    <div
      ref={stripRef}
      className={`stats-strip ${isVisible ? 'is-visible' : ''}`}
      aria-label="Verified profile summary"
    >
      <div className="container stats-strip-grid">
        {PROFILE_HIGHLIGHTS.map((item, idx) => (
          <div
            key={item.label}
            className="stats-strip-item"
            style={{ '--stat-idx': idx }}
          >
            <span className="stats-number" style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.4rem)' }}>
              {item.value}
            </span>
            <span className="stats-label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatsStrip;
