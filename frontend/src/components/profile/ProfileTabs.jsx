import React from 'react';

/**
 * Editorial tab strip for the three profile pages. Buttons sit on a single
 * hairline rule; the active one inverts to wine instead of glowing.
 */
const ProfileTabs = ({ tabs = [], active, onChange, ariaLabel = 'Profile sections' }) => (
  <div className="flex border border-ed-rule bg-ed-canvas" role="tablist" aria-label={ariaLabel}>
    {tabs.map((tab, i) => (
      <button
        key={tab.id}
        role="tab"
        aria-selected={active === tab.id}
        onClick={() => onChange(tab.id)}
        className={`flex items-center gap-2 flex-1 justify-center py-3 min-h-[44px] text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
          i > 0 ? 'border-l border-ed-rule' : ''
        } ${
          active === tab.id
            ? 'bg-ed-wine text-ed-canvas'
            : 'text-ed-ink-soft hover:bg-ed-parchment'
        }`}
      >
        {tab.Icon && <tab.Icon size={14} />} {tab.label}
      </button>
    ))}
  </div>
);

export default ProfileTabs;
