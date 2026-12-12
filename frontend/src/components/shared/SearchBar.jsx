import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

const SearchBar = ({ value, onChange, placeholder = 'Search...' }) => {
  const [focused, setFocused] = useState(false);

  return (
    <div
      className={`flex items-center gap-2 rounded-[6px] border bg-white px-4 py-2.5 transition-all ${
        focused ? 'border-ed-wine ring-2 ring-ed-wine/15' : 'border-ed-rule'
      }`}
    >
      <Search size={18} className="shrink-0 text-ed-ink-soft/60" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        className="flex-1 bg-transparent font-editorial-body text-sm text-ed-ink outline-none placeholder:text-ed-ink-soft/50"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="text-ed-ink-soft/60 transition-colors hover:text-ed-wine"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
