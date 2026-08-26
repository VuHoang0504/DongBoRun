import React from 'react';

interface DongSonProps {
  className?: string;
}

export const DongSonEmblem: React.FC<DongSonProps> = ({ className = 'w-24 h-24' }) => {
  return (
    <svg viewBox="0 0 200 200" className={`animate-spin-slow ${className}`}>
      {/* Outer Rim */}
      <circle cx="100" cy="100" r="95" fill="none" stroke="#facc15" strokeWidth="4" opacity="0.6" />
      <circle cx="100" cy="100" r="85" fill="none" stroke="#eab308" strokeWidth="2" strokeDasharray="6 4" opacity="0.8" />

      {/* Concentric Decorative Rings */}
      <circle cx="100" cy="100" r="70" fill="none" stroke="#ca8a04" strokeWidth="3" opacity="0.5" />
      <circle cx="100" cy="100" r="50" fill="none" stroke="#fef08a" strokeWidth="2" opacity="0.7" />

      {/* Central 12-Ray Dong Son Sunburst */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x1 = 100 + 15 * Math.cos(angle);
        const y1 = 100 + 15 * Math.sin(angle);
        const x2 = 100 + 42 * Math.cos(angle);
        const y2 = 100 + 42 * Math.sin(angle);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#facc15" strokeWidth="3" strokeLinecap="round" />;
      })}

      {/* Center Sun Core */}
      <circle cx="100" cy="100" r="14" fill="#facc15" opacity="0.9" />
    </svg>
  );
};
