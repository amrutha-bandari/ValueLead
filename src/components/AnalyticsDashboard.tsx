import React from 'react';
import type { Lead } from '../data/leads';

interface AnalyticsDashboardProps {
  leads: Lead[];
}

const BAR_COLORS: Record<string, string> = {
  Restaurant: 'linear-gradient(90deg, #6366f1, #818cf8)',
  Salon: 'linear-gradient(90deg, #ec4899, #f472b6)',
  Gym: 'linear-gradient(90deg, #22d3ee, #67e8f9)',
  Boutique: 'linear-gradient(90deg, #a78bfa, #c4b5fd)',
  Bakery: 'linear-gradient(90deg, #fbbf24, #fcd34d)',
  Clinic: 'linear-gradient(90deg, #34d399, #6ee7b7)',
};

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ leads }) => {
  // Count leads per category
  const categoryCounts: Record<string, number> = {};
  leads.forEach((lead) => {
    categoryCounts[lead.category] = (categoryCounts[lead.category] || 0) + 1;
  });

  const entries = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
  const maxCount = Math.max(...entries.map(([, c]) => c), 1);

  return (
    <div className="glass-card p-5">
      <div className="mb-4 flex items-center gap-2">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
        <h3 className="text-sm font-semibold text-accent-cyan">Analytics Dashboard</h3>
        <span className="ml-auto rounded-lg px-2 py-1 text-xs font-medium"
          style={{ background: 'rgba(34,211,238,0.1)', color: '#67e8f9', border: '1px solid rgba(34,211,238,0.2)' }}
        >
          {leads.length} Total Leads
        </span>
      </div>

      <div className="space-y-3">
        {entries.map(([category, count]) => {
          const pct = Math.round((count / maxCount) * 100);
          const gradient = BAR_COLORS[category] || 'linear-gradient(90deg, #64748b, #94a3b8)';
          return (
            <div key={category} className="group">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">{category}</span>
                <span className="font-bold tabular-nums" style={{ color: '#a5b4fc' }}>
                  {count} lead{count !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="h-7 w-full overflow-hidden rounded-lg"
                style={{ background: 'rgba(30,30,58,0.5)' }}
              >
                <div
                  className="analytics-bar flex items-center pl-3"
                  style={{
                    width: `${pct}%`,
                    background: gradient,
                    minWidth: '32px',
                  }}
                >
                  <span className="text-xs font-bold text-white/90 drop-shadow">
                    {Math.round((count / leads.length) * 100)}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
