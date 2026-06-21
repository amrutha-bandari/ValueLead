import React, { useEffect, useState } from 'react';
import type { Lead, LeadStatus } from '../data/leads';
import { ALL_STATUSES } from '../data/leads';
import type { ScoreResult } from '../data/scoringEngine';

interface LeadTableProps {
  leads: Lead[];
  scores: Map<number, ScoreResult>;
  onScoreClick: (lead: Lead) => void;
  onStatusChange: (leadId: number, status: LeadStatus) => void;
  onNotesChange: (leadId: number, notes: string) => void;
  // Phase 3 additions:
  onTeamAssignChange: (leadId: number, team: string) => void;
  onPushToCrm: (leadId: number) => void;
  pushingCrmIds: Record<number, boolean>;
  onEnrichLead: (leadId: number) => void;
  enrichingLeadIds: Record<number, boolean>;
  onRowClick: (lead: Lead) => void;
  selectedRowLeadId: number | null;
  // Phase 5 additions:
  onDeleteLead: (leadId: number) => void;
}

const STATUS_COLORS: Record<string, { bg: string; color: string; border: string }> = {
  New: { bg: 'rgba(99,102,241,0.12)', color: '#a5b4fc', border: 'rgba(99,102,241,0.25)' },
  Contacted: { bg: 'rgba(251,191,36,0.1)', color: '#fbbf24', border: 'rgba(251,191,36,0.25)' },
  Qualified: { bg: 'rgba(167,139,250,0.1)', color: '#c4b5fd', border: 'rgba(167,139,250,0.25)' },
  Negotiation: { bg: 'rgba(251,146,60,0.1)', color: '#fdba74', border: 'rgba(251,146,60,0.25)' },
  Won: { bg: 'rgba(52,211,153,0.1)', color: '#6ee7b7', border: 'rgba(52,211,153,0.25)' },
  Lost: { bg: 'rgba(251,113,133,0.1)', color: '#fda4af', border: 'rgba(251,113,133,0.25)' },
  Converted: { bg: 'rgba(52,211,153,0.1)', color: '#6ee7b7', border: 'rgba(52,211,153,0.25)' },
  Discarded: { bg: 'rgba(251,113,133,0.1)', color: '#fda4af', border: 'rgba(251,113,133,0.25)' },
};

function getScoreClass(score: number): string {
  if (score >= 70) return 'score-high';
  if (score >= 40) return 'score-mid';
  return 'score-low';
}

// Text Shuffle Animation Component
const ShufflingText: React.FC<{ text: string; isShuffling: boolean }> = ({ text, isShuffling }) => {
  const [display, setDisplay] = useState(text || '—');

  useEffect(() => {
    if (!isShuffling) {
      setDisplay(text || '—');
      return;
    }

    const chars = 'X$&#%?@*0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const interval = setInterval(() => {
      let rand = '';
      for (let i = 0; i < 7; i++) {
        rand += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      setDisplay(rand);
    }, 80);

    return () => clearInterval(interval);
  }, [isShuffling, text]);

  return (
    <span className={isShuffling ? 'font-mono text-accent-cyan font-bold animate-pulse' : 'text-slate-300'}>
      {display}
    </span>
  );
};

const LeadTable: React.FC<LeadTableProps> = ({
  leads,
  scores,
  onScoreClick,
  onStatusChange,
  onNotesChange,
  onTeamAssignChange,
  onPushToCrm,
  pushingCrmIds,
  onEnrichLead,
  enrichingLeadIds,
  onRowClick,
  selectedRowLeadId,
  onDeleteLead,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  return (
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="vl-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Business Name</th>
              <th>Category</th>
              <th>City</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Website</th>
              <th>Social</th>
              <th>Opened</th>
              <th>Team</th>
              <th>Status</th>
              <th>Score</th>
              <th>Employees</th>
              <th>Revenue</th>
              <th style={{ minWidth: '180px' }}>Sales Context Notes</th>
              <th style={{ minWidth: '220px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td colSpan={16} className="py-12 text-center text-surface-400">
                  <div className="flex flex-col items-center gap-2">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <span>No leads match your filters</span>
                  </div>
                </td>
              </tr>
            ) : (
              leads.map((lead, idx) => {
                const scoreResult = scores.get(lead.id);
                const total = scoreResult?.total ?? 0;
                const statusStyle = STATUS_COLORS[lead.status] || STATUS_COLORS.New;
                const isSelected = selectedRowLeadId === lead.id;
                const isPushing = !!pushingCrmIds[lead.id];
                const isEnriching = !!enrichingLeadIds[lead.id];

                return (
                  <tr
                    key={lead.id}
                    onClick={() => onRowClick(lead)}
                    className={`cursor-pointer border-l-2 transition-all ${
                      isSelected
                        ? 'bg-brand-500/10 border-l-brand-400'
                        : 'border-l-transparent hover:bg-surface-700/20'
                    }`}
                  >
                    <td className="font-mono text-xs text-surface-500">{idx + 1}</td>
                    <td className="font-semibold text-white">{lead.name}</td>
                    <td>
                      <span className="rounded-md px-2 py-0.5 text-xs font-medium"
                        style={{ background: 'rgba(99,102,241,0.1)', color: '#c7d2fe' }}
                      >
                        {lead.category}
                      </span>
                    </td>
                    <td className="text-slate-300">{lead.city}</td>
                    <td className="font-mono text-xs text-slate-400">
                      {lead.phone || <span className="text-surface-600">—</span>}
                    </td>
                    <td className="text-xs">
                      {lead.email ? (
                        <span className="text-accent-cyan">{lead.email}</span>
                      ) : (
                        <span className="text-surface-600">—</span>
                      )}
                    </td>
                    <td>
                      {lead.websiteUrl ? (
                        <a
                          href={lead.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate-link"
                          title={lead.websiteUrl}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {lead.websiteUrl.replace(/^https?:\/\//, '')}
                        </a>
                      ) : (
                        <span className="rounded-md px-2 py-0.5 text-xs"
                          style={{ background: 'rgba(251,113,133,0.1)', color: '#fda4af' }}
                        >
                          No site
                        </span>
                      )}
                    </td>
                    <td>
                      {lead.socialMediaUrl ? (
                        <a
                          href={lead.socialMediaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate-link"
                          title={lead.socialMediaUrl}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {lead.socialMediaUrl.replace(/^https?:\/\//, '')}
                        </a>
                      ) : (
                        <span className="text-surface-600">—</span>
                      )}
                    </td>
                    <td className="text-xs text-slate-400 tabular-nums">{lead.dateOpened}</td>
                    
                    {/* Interactive Assignment Dropdown */}
                    <td onClick={(e) => e.stopPropagation()}>
                      <select
                        className="text-xs font-medium text-accent-violet bg-transparent border border-surface-600/30 rounded px-1.5 py-0.5 focus:border-brand-500 outline-none cursor-pointer"
                        value={lead.teamAssignment === 'Team Alpha' || lead.teamAssignment === 'Team Beta' || lead.teamAssignment === 'Team Gamma' ? 'John' : lead.teamAssignment}
                        onChange={(e) => onTeamAssignChange(lead.id, e.target.value)}
                      >
                        <option value="Alex" className="bg-surface-800 text-white">Alex</option>
                        <option value="Sarah" className="bg-surface-800 text-white">Sarah</option>
                        <option value="John" className="bg-surface-800 text-white">John</option>
                      </select>
                    </td>

                    {/* Interactive Status Dropdown */}
                    <td onClick={(e) => e.stopPropagation()}>
                      <select
                        className="status-dropdown"
                        value={lead.status}
                        onChange={(e) => onStatusChange(lead.id, e.target.value as LeadStatus)}
                        style={{
                          background: statusStyle.bg,
                          color: statusStyle.color,
                          borderColor: statusStyle.border,
                        }}
                      >
                        {ALL_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    
                    {/* Score Badge */}
                    <td onClick={(e) => e.stopPropagation()}>
                      <button
                        className={`score-badge ${getScoreClass(total)}`}
                        onClick={() => onScoreClick(lead)}
                        title="Click to see score breakdown"
                      >
                        {total}
                      </button>
                    </td>

                    {/* Enriched: Employees */}
                    <td className="text-xs">
                      <ShufflingText text={lead.estimatedHeadcount || ''} isShuffling={isEnriching} />
                    </td>

                    {/* Enriched: Revenue */}
                    <td className="text-xs">
                      <ShufflingText text={lead.annualRevenue || ''} isShuffling={isEnriching} />
                    </td>

                    {/* Inline Notes */}
                    <td onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        className="notes-input"
                        placeholder="Add notes..."
                        value={lead.notes}
                        onChange={(e) => onNotesChange(lead.id, e.target.value)}
                      />
                    </td>

                    {/* Action buttons */}
                    <td onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-2">
                        {/* CRM Sync Button */}
                        <button
                          onClick={() => onPushToCrm(lead.id)}
                          disabled={isPushing}
                          className="flex items-center gap-1 rounded bg-surface-700/50 hover:bg-surface-600 border border-surface-600/30 px-2 py-1 text-[10px] font-bold text-white transition disabled:opacity-50 shrink-0"
                        >
                          {isPushing ? (
                            <>
                              <svg className="h-3 w-3 animate-spin text-accent-cyan" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                              </svg>
                              <span>Syncing...</span>
                            </>
                          ) : (
                            <>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                              </svg>
                              <span>Push CRM</span>
                            </>
                          )}
                        </button>

                        {/* Enrich Data Button */}
                        {!lead.estimatedHeadcount ? (
                          <button
                            onClick={() => onEnrichLead(lead.id)}
                            disabled={isEnriching}
                            className="flex items-center gap-1 rounded bg-indigo-950/40 hover:bg-indigo-900 border border-indigo-500/20 px-2 py-1 text-[10px] font-bold text-indigo-300 transition disabled:opacity-50 shrink-0"
                          >
                            {isEnriching ? (
                              <span>Enriching...</span>
                            ) : (
                              <>
                                <span>✨ Enrich</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="flex items-center gap-1 rounded bg-accent-emerald/10 border border-accent-emerald/20 px-2 py-1 text-[9px] font-bold text-accent-emerald shrink-0">
                            ✓ Enriched
                          </span>
                        )}

                        {/* Delete Lead Button */}
                        {confirmDeleteId === lead.id ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => { onDeleteLead(lead.id); setConfirmDeleteId(null); }}
                              className="flex items-center gap-1 rounded bg-rose-950/60 hover:bg-rose-900 border border-rose-500/30 px-2 py-1 text-[10px] font-bold text-rose-300 transition shrink-0"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded px-1.5 py-1 text-[10px] text-surface-400 hover:text-white transition"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(lead.id)}
                            className="flex items-center gap-1 rounded bg-surface-800/50 hover:bg-rose-950/40 border border-surface-700/30 hover:border-rose-500/20 px-2 py-1 text-[10px] font-bold text-surface-400 hover:text-rose-400 transition shrink-0"
                            title="Delete this lead"
                          >
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeadTable;
