import React from 'react';
import type { ScoringWeights } from '../data/scoringEngine';
import { DEFAULT_WEIGHTS } from '../data/scoringEngine';

interface AdminPanelProps {
  open: boolean;
  weights: ScoringWeights;
  onWeightsChange: (w: ScoringWeights) => void;
  onClose: () => void;
}

const WEIGHT_FIELDS: { key: keyof ScoringWeights; label: string; description: string; icon: string }[] = [
  {
    key: 'noWebsite',
    label: 'No Website Bonus',
    description: 'Points awarded when a business has no website (high-value digital prospect)',
    icon: '🌐',
  },
  {
    key: 'hasEmail',
    label: 'Has Email Bonus',
    description: 'Points awarded when an email address is available',
    icon: '📧',
  },
  {
    key: 'hasPhone',
    label: 'Has Phone Bonus',
    description: 'Points awarded when a phone number is available',
    icon: '📞',
  },
  {
    key: 'recentlyOpened',
    label: 'Recently Opened Bonus',
    description: 'Points awarded when business opened within last 6 months',
    icon: '📅',
  },
];

const AdminPanel: React.FC<AdminPanelProps> = ({ open, weights, onWeightsChange, onClose }) => {
  const handleChange = (key: keyof ScoringWeights, value: string) => {
    const num = Math.max(0, Math.min(100, parseInt(value) || 0));
    onWeightsChange({ ...weights, [key]: num });
  };

  const isDefault = JSON.stringify(weights) === JSON.stringify(DEFAULT_WEIGHTS);

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/40"
          onClick={onClose}
          style={{ backdropFilter: 'blur(2px)' }}
        />
      )}

      {/* Panel */}
      <div className={`admin-panel ${open ? 'open' : ''}`} style={{ zIndex: 60 }}>
        <div className="p-6">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Admin Panel</h2>
              <p className="text-xs text-surface-400">Configure scoring weights</p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-surface-400 transition hover:bg-surface-700 hover:text-white"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Info banner */}
          <div className="mb-5 rounded-xl p-3"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, rgba(34,211,238,0.06) 100%)',
              border: '1px solid rgba(99,102,241,0.2)',
            }}
          >
            <p className="text-xs text-brand-300">
              <strong>💡 Tip:</strong> Changes apply instantly across all leads. Set each weight between 0–100.
            </p>
          </div>

          {/* Industry Default Weight Templates */}
          <div className="mb-5 rounded-xl p-4"
            style={{ background: 'rgba(30,30,58,0.5)', border: '1px solid rgba(99,102,241,0.1)' }}
          >
            <label htmlFor="industry-template-select" className="mb-2 block text-xs font-semibold text-white">
              🛠️ Industry Default Weight Templates
            </label>
            <select
              id="industry-template-select"
              className="vl-select w-full"
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'retail') {
                  onWeightsChange({ noWebsite: 50, hasEmail: 15, hasPhone: 25, recentlyOpened: 10 });
                } else if (val === 'services') {
                  onWeightsChange({ noWebsite: 30, hasEmail: 30, hasPhone: 20, recentlyOpened: 20 });
                } else if (val === 'healthcare') {
                  onWeightsChange({ noWebsite: 20, hasEmail: 25, hasPhone: 40, recentlyOpened: 15 });
                }
              }}
              defaultValue=""
            >
              <option value="" disabled>Select template (Retail, Services, Healthcare)...</option>
              <option value="retail">Retail Default Template</option>
              <option value="services">Services Default Template</option>
              <option value="healthcare">Healthcare Default Template</option>
            </select>
          </div>

          {/* Weight inputs */}
          <div className="space-y-4">
            {WEIGHT_FIELDS.map((field) => (
              <div key={field.key} className="rounded-xl p-4"
                style={{ background: 'rgba(30,30,58,0.5)', border: '1px solid rgba(99,102,241,0.1)' }}
              >
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-lg">{field.icon}</span>
                  <label htmlFor={`weight-${field.key}`} className="text-sm font-semibold text-white">
                    {field.label}
                  </label>
                </div>
                <p className="mb-3 text-xs text-surface-400">{field.description}</p>
                <div className="flex items-center gap-3">
                  <input
                    id={`weight-${field.key}`}
                    type="number"
                    min="0"
                    max="100"
                    className="vl-input w-24 text-center font-bold tabular-nums"
                    value={weights[field.key]}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                  />
                  <span className="text-xs text-surface-400">points</span>
                  <span className="ml-auto rounded-md px-2 py-1 text-xs font-medium"
                    style={{
                      background: weights[field.key] !== DEFAULT_WEIGHTS[field.key]
                        ? 'rgba(251,191,36,0.12)' : 'rgba(52,211,153,0.08)',
                      color: weights[field.key] !== DEFAULT_WEIGHTS[field.key]
                        ? '#fbbf24' : '#6ee7b7',
                      border: `1px solid ${weights[field.key] !== DEFAULT_WEIGHTS[field.key]
                        ? 'rgba(251,191,36,0.2)' : 'rgba(52,211,153,0.15)'}`,
                    }}
                  >
                    {weights[field.key] !== DEFAULT_WEIGHTS[field.key]
                      ? `Modified (default: ${DEFAULT_WEIGHTS[field.key]})`
                      : 'Default'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Max possible score */}
          <div className="mt-5 rounded-xl p-4"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(167,139,250,0.06))',
              border: '1px solid rgba(99,102,241,0.15)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-surface-300">Max Possible Score</span>
              <span className="text-xl font-extrabold gradient-text tabular-nums">
                {weights.noWebsite + weights.hasEmail + weights.hasPhone + weights.recentlyOpened}
              </span>
            </div>
          </div>

          {/* Reset button */}
          <button
            className="vl-btn vl-btn-ghost mt-5 w-full justify-center"
            disabled={isDefault}
            onClick={() => onWeightsChange({ ...DEFAULT_WEIGHTS })}
            style={{ opacity: isDefault ? 0.4 : 1 }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
            Reset to Defaults
          </button>
        </div>
      </div>
    </>
  );
};

export default AdminPanel;
