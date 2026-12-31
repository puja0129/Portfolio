import React from 'react';

/**
 * Custom animated geometric monogram based on Puja Lakum's initials (PL).
 */
export const PLMonogram = ({ size = 46, className = '', label = 'Puja Lakum monogram' }) => (
  <span className={`atelier-monogram ${className}`} role="img" aria-label={label}>
    <svg
      viewBox="0 0 56 56"
      className="atelier-monogram-svg"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="52" height="52" rx="14" className="atelier-monogram-frame" />
      {/* Stylized P */}
      <path
        d="M16 40V16h9.5a6.5 6.5 0 0 1 0 13H16"
        className="atelier-monogram-stroke"
      />
      {/* Interlocking L */}
      <path
        d="M31 24v16h11"
        className="atelier-monogram-stroke"
        style={{ animationDelay: '0.32s' }}
      />
      <circle cx="42" cy="18" r="2" fill="currentColor" opacity="0.7" />
    </svg>
  </span>
);

export default PLMonogram;
