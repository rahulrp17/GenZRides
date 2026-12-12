import React from 'react';

const Badge = ({ variant = 'default', children, className = '' }) => {
  const variants = {
    default: 'bg-ed-parchment text-ed-ink border border-ed-rule',
    neutral: 'bg-ed-parchment text-ed-ink border border-ed-rule',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
    danger: 'bg-red-50 text-red-700 border border-red-200',
    info: 'bg-ed-navy/[0.06] text-ed-navy border border-ed-navy/20',
    purple: 'bg-ed-wine/[0.07] text-ed-wine border border-ed-wine/25',
    indigo: 'bg-ed-navy/[0.06] text-ed-navy border border-ed-navy/20',
    wine: 'bg-ed-wine/[0.07] text-ed-wine border border-ed-wine/25',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-editorial-body text-xs font-semibold ${variants[variant] || variants.default} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
