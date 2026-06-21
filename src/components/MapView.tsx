import React, { useState, useMemo } from 'react';
import type { Lead } from '../data/leads';
import type { ScoreResult } from '../data/scoringEngine';

interface MapViewProps {
  leads: Lead[];
  scores: Map<number, ScoreResult>;
}

interface CityInfo {
  name: string;
  x: string; // Left %
  y: string; // Top %
  gridIndex: number; // 0 to 15 for 4x4 grid density overlay
}

const CITIES: CityInfo[] = [
  { name: 'Delhi', x: '45%', y: '22%', gridIndex: 1 },
  { name: 'Jaipur', x: '35%', y: '32%', gridIndex: 4 },
  { name: 'Mumbai', x: '32%', y: '58%', gridIndex: 8 },
  { name: 'Pune', x: '38%', y: '64%', gridIndex: 9 },
  { name: 'Hyderabad', x: '52%', y: '66%', gridIndex: 10 },
  { name: 'Bangalore', x: '48%', y: '80%', gridIndex: 13 },
  { name: 'Chennai', x: '58%', y: '82%', gridIndex: 14 },
];

const MapView: React.FC<MapViewProps> = ({ leads, scores }) => {
  const [densityOverlay, setDensityOverlay] = useState(false);
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);

  // Group leads by city
  const cityLeadsMap = useMemo(() => {
    const map = new Map<string, Lead[]>();
    leads.forEach((lead) => {
      const city = lead.city;
      if (!map.has(city)) {
        map.set(city, []);
      }
      map.get(city)!.push(lead);
    });
    return map;
  }, [leads]);

  // Calculate city metrics
  const cityMetrics = useMemo(() => {
    const metrics: Record<string, { count: number; avgScore: number }> = {};
    CITIES.forEach((c) => {
      const list = cityLeadsMap.get(c.name) || [];
      const totalScore = list.reduce((sum, lead) => {
        const score = scores.get(lead.id)?.total ?? 0;
        return sum + score;
      }, 0);
      metrics[c.name] = {
        count: list.length,
        avgScore: list.length > 0 ? Math.round(totalScore / list.length) : 0,
      };
    });
    return metrics;
  }, [cityLeadsMap, scores]);

  // Calculate density of each of the 16 grid cells (4x4)
  const gridDensities = useMemo(() => {
    const densities = Array(16).fill(0);
    CITIES.forEach((c) => {
      const count = cityMetrics[c.name]?.count ?? 0;
      densities[c.gridIndex] += count;
    });
    return densities;
  }, [cityMetrics]);

  const maxGridCount = Math.max(...gridDensities, 1);

  // Get density color shading
  const getShadingColor = (count: number) => {
    if (count === 0) return 'rgba(30, 30, 58, 0.1)';
    const pct = count / maxGridCount;
    // Shade from cyan/purple to amber/rose depending on count
    if (pct > 0.7) return 'rgba(239, 68, 68, 0.25)'; // High: Red
    if (pct > 0.4) return 'rgba(245, 158, 11, 0.2)';  // Mid: Amber
    return 'rgba(16, 185, 129, 0.15)';              // Low: Emerald
  };

  return (
    <div className="glass-card flex flex-col p-6">
      {/* Map Control Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white">Geographic Lead Distribution Map</h3>
          <p className="text-xs text-surface-400">Visual mapping of active business opportunities across regions</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-300">Competitor Density Overlay:</span>
          <button
            onClick={() => setDensityOverlay(!densityOverlay)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              densityOverlay ? 'bg-brand-500' : 'bg-surface-600'
            }`}
            id="density-overlay-switch"
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                densityOverlay ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Main Map Visual Container */}
      <div className="relative min-h-[460px] w-full overflow-hidden rounded-xl border border-surface-600/30 bg-surface-950 p-4"
        style={{
          backgroundImage: 'radial-gradient(var(--color-surface-800) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        {/* Density Overlay Grid Grid */}
        {densityOverlay && (
          <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 gap-1 p-2 opacity-80 transition-all duration-500">
            {gridDensities.map((count, idx) => (
              <div
                key={idx}
                className="flex items-center justify-center rounded border border-surface-500/10 text-[9px] font-bold text-surface-500/50 transition-colors"
                style={{
                  backgroundColor: getShadingColor(count),
                  backdropFilter: 'blur(1px)',
                }}
              >
                {count > 0 && `Zone ${idx + 1} (${count} leads)`}
              </div>
            ))}
          </div>
        )}

        {/* Abstract India/Region Graphic Outlines */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.06] pointer-events-none">
          <svg width="400" height="400" viewBox="0 0 100 100" fill="none" stroke="#6366f1" strokeWidth="0.5">
            {/* abstract polygon map layout */}
            <polygon points="50,5 90,30 85,75 55,95 20,80 10,40 25,15" />
            <polygon points="50,15 80,35 75,70 52,85 25,72 18,40 30,22" />
            <circle cx="50" cy="50" r="30" strokeDasharray="1,2" />
            <circle cx="50" cy="50" r="15" strokeDasharray="1,1" />
          </svg>
        </div>

        {/* City Markers */}
        {CITIES.map((city) => {
          const metrics = cityMetrics[city.name] || { count: 0, avgScore: 0 };
          const isHovered = hoveredCity === city.name;
          const hasLeads = metrics.count > 0;

          // Color coded markers based on avg score
          let color = '#94a3b8'; // Default grey
          let glow = 'rgba(148, 163, 184, 0.4)';
          if (hasLeads) {
            if (metrics.avgScore >= 70) {
              color = '#34d399'; // Emerald
              glow = 'rgba(52, 211, 153, 0.5)';
            } else if (metrics.avgScore >= 40) {
              color = '#fbbf24'; // Amber
              glow = 'rgba(251, 191, 36, 0.5)';
            } else {
              color = '#fb7185'; // Rose
              glow = 'rgba(251, 113, 133, 0.5)';
            }
          }

          return (
            <div
              key={city.name}
              className="absolute"
              style={{ left: city.x, top: city.y, transform: 'translate(-50%, -50%)', zIndex: isHovered ? 30 : 10 }}
              onMouseEnter={() => setHoveredCity(city.name)}
              onMouseLeave={() => setHoveredCity(null)}
            >
              {/* Pulsing ring */}
              <div
                className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300"
                style={{
                  background: isHovered ? glow : 'transparent',
                  animation: hasLeads ? 'ping 2.5s cubic-bezier(0, 0, 0.2, 1) infinite' : 'none',
                  opacity: 0.15,
                }}
              />

              {/* Marker pin */}
              <button
                className="relative flex items-center justify-center rounded-full border shadow-xl transition-all duration-300"
                style={{
                  width: isHovered ? '24px' : '16px',
                  height: isHovered ? '24px' : '16px',
                  backgroundColor: color,
                  borderColor: 'rgba(255,255,255,0.25)',
                  boxShadow: `0 0 12px ${glow}`,
                }}
              >
                {isHovered && (
                  <span className="text-[10px] font-extrabold text-surface-950 tabular-nums">
                    {metrics.count}
                  </span>
                )}
              </button>

              {/* Label */}
              <span className={`absolute left-full ml-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-0.5 text-xs font-semibold text-white/90 shadow-md transition-all ${
                isHovered ? 'bg-surface-800 border border-surface-600' : 'bg-surface-950/80 border border-surface-800'
              }`}
                style={{ whiteSpace: 'nowrap' }}
              >
                {city.name}
              </span>

              {/* Tooltip detail window */}
              {isHovered && (
                <div
                  className="absolute top-full left-1/2 mt-2 w-72 -translate-x-1/2 rounded-xl p-4 shadow-2xl transition-all"
                  style={{
                    background: 'linear-gradient(135deg, rgba(15, 15, 30, 0.95) 0%, rgba(10, 10, 20, 0.98) 100%)',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  <div className="mb-2 flex items-center justify-between border-b border-surface-700/50 pb-2">
                    <span className="text-sm font-bold text-white">{city.name}</span>
                    <span className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                      style={{ backgroundColor: color + '22', color: color, border: `1px solid ${color}35` }}
                    >
                      {metrics.count} Active Lead{metrics.count !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {metrics.count > 0 ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-surface-400">
                        <span>Average Score:</span>
                        <span className="font-bold tabular-nums" style={{ color: color }}>
                          {metrics.avgScore} pts
                        </span>
                      </div>
                      
                      <div className="max-h-[140px] overflow-y-auto pr-1 space-y-1.5 scrollbar-thin">
                        {(cityLeadsMap.get(city.name) || []).map((lead) => {
                          const sc = scores.get(lead.id)?.total ?? 0;
                          return (
                            <div key={lead.id} className="flex items-center justify-between rounded bg-surface-800/40 p-1.5 text-xs hover:bg-surface-800/80">
                              <span className="truncate text-slate-200 font-medium" style={{ maxWidth: '140px' }}>
                                {lead.name}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="text-[10px] text-surface-400 font-mono">{lead.category}</span>
                                <span className="font-extrabold"
                                  style={{
                                    color: sc >= 70 ? '#34d399' : sc >= 40 ? '#fbbf24' : '#fb7185',
                                  }}
                                >
                                  {sc}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className="text-center text-xs italic text-surface-500">No leads sourced in this city yet</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Grid Legend Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-surface-800 pt-3">
        <div className="flex items-center gap-4 text-xs">
          <span className="text-surface-400 font-medium">Scoring Legend (Average City Score):</span>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-accent-emerald" />
            <span className="text-slate-300">High (≥70)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-accent-amber" />
            <span className="text-slate-300">Medium (40-69)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-accent-rose" />
            <span className="text-slate-300">Low (&lt;40)</span>
          </div>
        </div>
        {densityOverlay && (
          <div className="flex items-center gap-3 text-xs">
            <span className="text-surface-400 font-medium">Density Shading:</span>
            <div className="flex gap-2">
              <span className="rounded px-2 py-0.5 text-[10px] font-bold text-red-400 bg-red-950/20 border border-red-500/30">High Density Zone</span>
              <span className="rounded px-2 py-0.5 text-[10px] font-bold text-amber-400 bg-amber-950/20 border border-amber-500/30">Moderate Zone</span>
              <span className="rounded px-2 py-0.5 text-[10px] font-bold text-emerald-400 bg-emerald-950/20 border border-emerald-500/30">Low Density Zone</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MapView;
