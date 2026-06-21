import React, { useState } from 'react';

interface LeadSourceInputProps {
  categoryFilter: string;
  cityFilter: string;
  onCategoryChange: (v: string) => void;
  onCityChange: (v: string) => void;
  onSaveSearch: (name: string) => void;
  hasActiveFilters: boolean;
}

const LeadSourceInput: React.FC<LeadSourceInputProps> = ({
  categoryFilter,
  cityFilter,
  onCategoryChange,
  onCityChange,
  onSaveSearch,
  hasActiveFilters,
}) => {
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [listName, setListName] = useState('');

  const handleSave = () => {
    if (!listName.trim()) return;
    onSaveSearch(listName.trim());
    setListName('');
    setShowSaveInput(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') { setShowSaveInput(false); setListName(''); }
  };

  return (
    <div className="glass-card p-5">
      <div className="mb-3 flex items-center gap-2">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <h3 className="text-sm font-semibold text-brand-300">Lead Source Filters</h3>
        <button
          className="vl-btn vl-btn-ghost ml-auto text-xs"
          style={{ padding: '6px 12px', fontSize: '0.7rem' }}
          onClick={() => setShowSaveInput(!showSaveInput)}
          disabled={!hasActiveFilters}
          title={hasActiveFilters ? 'Save current filter results as a named list' : 'Apply filters first to save a search'}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
          Save Current Search
        </button>
      </div>

      {/* Save search inline input */}
      {showSaveInput && (
        <div className="mb-3 flex items-center gap-2 rounded-xl p-3"
          style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}
        >
          <input
            type="text"
            className="vl-input flex-1"
            style={{ padding: '8px 12px', fontSize: '0.8rem' }}
            placeholder="Enter list name..."
            value={listName}
            onChange={(e) => setListName(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
          <button
            onClick={handleSave}
            className="vl-btn vl-btn-primary"
            style={{ padding: '8px 14px', fontSize: '0.75rem' }}
            disabled={!listName.trim()}
          >
            Save
          </button>
          <button
            onClick={() => { setShowSaveInput(false); setListName(''); }}
            className="rounded-lg p-1.5 text-surface-400 transition hover:bg-surface-700 hover:text-white"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="category-filter" className="mb-1 block text-xs font-medium text-surface-400">
            Business Category
          </label>
          <input
            id="category-filter"
            type="text"
            className="vl-input"
            placeholder="e.g. Restaurant, Salon, Gym..."
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="city-filter" className="mb-1 block text-xs font-medium text-surface-400">
            Geographic Area (City / Locality)
          </label>
          <input
            id="city-filter"
            type="text"
            className="vl-input"
            placeholder="e.g. Mumbai, Delhi, Bangalore..."
            value={cityFilter}
            onChange={(e) => onCityChange(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default LeadSourceInput;
