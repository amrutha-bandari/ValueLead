import React from 'react';

export type SortOption = 'score-desc' | 'score-asc' | 'category' | 'city';

interface FilterBarProps {
  sortBy: SortOption;
  onSortChange: (v: SortOption) => void;
  totalShown: number;
  totalAll: number;
}

const FilterBar: React.FC<FilterBarProps> = ({ sortBy, onSortChange, totalShown, totalAll }) => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="4" y1="21" x2="4" y2="14" />
          <line x1="4" y1="10" x2="4" y2="3" />
          <line x1="12" y1="21" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12" y2="3" />
          <line x1="20" y1="21" x2="20" y2="16" />
          <line x1="20" y1="12" x2="20" y2="3" />
          <line x1="1" y1="14" x2="7" y2="14" />
          <line x1="9" y1="8" x2="15" y2="8" />
          <line x1="17" y1="16" x2="23" y2="16" />
        </svg>
        <label htmlFor="sort-select" className="text-xs font-semibold text-surface-400">
          Sort By
        </label>
      </div>
      <select
        id="sort-select"
        className="vl-select"
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value as SortOption)}
      >
        <option value="score-desc">Score: High → Low</option>
        <option value="score-asc">Score: Low → High</option>
        <option value="category">Category (A–Z)</option>
        <option value="city">City (A–Z)</option>
      </select>

      <span className="ml-auto rounded-lg px-3 py-1.5 text-xs font-medium"
        style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.15)' }}
      >
        Showing <strong>{totalShown}</strong> of <strong>{totalAll}</strong> leads
      </span>
    </div>
  );
};

export default FilterBar;
