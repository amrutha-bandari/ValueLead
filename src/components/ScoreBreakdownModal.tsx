import React from 'react';
import type { Lead } from '../data/leads';
import type { ScoreResult } from '../data/scoringEngine';

interface ScoreBreakdownModalProps {
  lead: Lead;
  scoreResult: ScoreResult;
  onClose: () => void;
}

const ScoreBreakdownModal: React.FC<ScoreBreakdownModalProps> = ({ lead, scoreResult, onClose }) => {
  function getScoreGradient(score: number): string {
    if (score >= 70) return 'linear-gradient(135deg, #34d399, #22d3ee)';
    if (score >= 40) return 'linear-gradient(135deg, #fbbf24, #fb923c)';
    return 'linear-gradient(135deg, #fb7185, #f43f5e)';
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content glass-card mx-4 w-full max-w-lg p-0"
        onClick={(e) => e.stopPropagation()}
        style={{ border: '1px solid rgba(99,102,241,0.25)' }}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-surface-700/50 p-5">
          <div>
            <p className="text-xs font-medium text-surface-400">Score Breakdown</p>
            <h2 className="mt-1 text-lg font-bold text-white">{lead.name}</h2>
            <p className="mt-0.5 text-xs text-surface-400">{lead.category} · {lead.city}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-extrabold"
              style={{ background: getScoreGradient(scoreResult.total), color: scoreResult.total >= 40 ? '#0a0a1a' : '#fff' }}
            >
              {scoreResult.total}
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-surface-400 transition hover:bg-surface-700 hover:text-white"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Breakdown Table */}
        <div className="p-5">
          <div className="space-y-3">
            {scoreResult.breakdown.map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl p-3 transition"
                style={{
                  background: item.applied
                    ? 'rgba(52,211,153,0.06)'
                    : 'rgba(251,113,133,0.04)',
                  border: `1px solid ${item.applied ? 'rgba(52,211,153,0.15)' : 'rgba(251,113,133,0.1)'}`,
                }}
              >
                {/* Status icon */}
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                  style={{
                    background: item.applied
                      ? 'rgba(52,211,153,0.15)'
                      : 'rgba(251,113,133,0.1)',
                  }}
                >
                  {item.applied ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fb7185" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  )}
                </div>

                {/* Rule info */}
                <div className="flex-1">
                  <p className="text-sm font-semibold text-white">{item.rule}</p>
                  <p className="text-xs text-surface-400">{item.description}</p>
                </div>

                {/* Points */}
                <div className="text-right">
                  <span
                    className="text-lg font-extrabold tabular-nums"
                    style={{ color: item.applied ? '#6ee7b7' : '#fda4af' }}
                  >
                    {item.applied ? `+${item.pointsAwarded}` : '0'}
                  </span>
                  <p className="text-xs text-surface-500">/ {item.maxPoints}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="mt-4 flex items-center justify-between rounded-xl p-4"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, rgba(34,211,238,0.08) 100%)',
              border: '1px solid rgba(99,102,241,0.2)',
            }}
          >
            <span className="text-sm font-semibold text-brand-300">Total Score</span>
            <span className="text-2xl font-extrabold gradient-text tabular-nums">
              {scoreResult.total} / {scoreResult.breakdown.reduce((s, b) => s + b.maxPoints, 0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScoreBreakdownModal;
