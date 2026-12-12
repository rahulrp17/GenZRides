import React from 'react';
import { motion as Motion } from 'framer-motion';

const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    {Icon && (
      <Motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-ed-rule bg-ed-parchment"
      >
        <Icon className="text-ed-ink-soft/70" size={32} />
      </Motion.div>
    )}
    <h3 className="mb-2 font-editorial text-lg font-bold text-ed-ink">{title}</h3>
    {description && (
      <p className="mb-6 max-w-sm font-editorial-body text-sm leading-[1.7] text-ed-ink-soft">{description}</p>
    )}
    {action}
  </div>
);

export default EmptyState;
