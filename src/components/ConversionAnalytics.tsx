import React from 'react';
import type { Lead } from '../data/leads';
import type { ScoreResult } from '../data/scoringEngine';

interface ConversionAnalyticsProps {
  leads: Lead[];
  scores: Map<number, ScoreResult>;
}

interface TierInfo {
  name: string;
  min: number;
  max: number;
  color: string;
  bgColor: string;
  progressColor: string;
  description: string;
}

const TIERS: TierInfo[] = [
  {
    name: 'High Score Tier',
    min: 70,
    max: 100,
    color: '#34d399',
    bgColor: 'rgba(52,211,153,0.1)',
    progressColor: 'linear-gradient(90deg, #34d399, #10b981)',
    description: 'Score 70–100: Hot prospects lacking websites, highly responsive to outreach.',
  },
  {
    name: 'Mid Score Tier',
    min: 40,
    max: 69,
    color: '#fbbf24',
    bgColor: 'rgba(251,191,36,0.1)',
    progressColor: 'linear-gradient(90deg, #fbbf24, #d97706)',
    description: 'Score 40–69: Warm opportunities missing some contact details or recently opened.',
  },
  {
    name: 'Low Score Tier',
    min: 0,
    max: 39,
    color: '#fb7185',
    bgColor: 'rgba(251,113,133,0.1)',
    progressColor: 'linear-gradient(90deg, #fb7185, #e11d48)',
    description: 'Score 0–39: Cold accounts with mature websites and low direct contact values.',
  },
];

const ConversionAnalytics: React.FC<ConversionAnalyticsProps> = ({ leads, scores }) => {
  const stats = TIERS.map((tier) => {
    const tierLeads = leads.filter((l) => {
      const score = scores.get(l.id)?.total ?? 0;
      return score >= tier.min && score <= tier.max;
    });

    const total = tierLeads.length;
    const converted = tierLeads.filter(
      (l) => l.status === 'Won' || l.status === 'Converted'
    ).length;

    const rate = total > 0 ? Math.round((converted / total) * 100) : 0;

    return {
      ...tier,
      total,
      converted,
      rate,
    };
  });

  return (
    <div className="glass-card p-5">
      <div className="mb-4 flex items-center gap-2">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
        <h3 className="text-sm font-semibold text-accent-violet">Conversion Analytics by Score</h3>
      </div>

      <div className="space-y-4">
        {stats.map((stat) => (
          <div
            key={stat.name}
            className="rounded-xl border border-surface-700/50 p-4 transition hover:bg-surface-800/20"
            style={{ backgroundColor: 'rgba(30,30,58,0.3)' }}
          >
            {/* Header info */}
            <div className="mb-2 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold" style={{ color: stat.color }}>
                  {stat.name}
                </span>
                <span className="ml-2 text-[10px] text-surface-400 tabular-nums">
                  ({stat.min}–{stat.max} pts)
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold text-slate-300">Conversion Rate: </span>
                <span className="text-sm font-extrabold tabular-nums text-white" style={{ textShadow: `0 0 10px ${stat.color}44` }}>
                  {stat.rate}%
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mb-3 h-3 w-full rounded-full bg-surface-900 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000 ease-out"
                style={{
                  width: `${stat.rate}%`,
                  background: stat.progressColor,
                }}
              />
            </div>

            {/* Counts and desc */}
            <div className="flex items-center justify-between text-[11px] text-surface-400">
              <span className="truncate max-w-[210px] italic text-[10px]">{stat.description}</span>
              <span className="font-semibold tabular-nums shrink-0 text-slate-300">
                {stat.converted} of {stat.total} won
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConversionAnalytics;
