import React, { useState } from 'react';
import type { SavedList } from '../data/leads';

interface SavedListsSidebarProps {
  open: boolean;
  savedLists: SavedList[];
  activeListId: string | null;
  onLoadList: (id: string) => void;
  onClearActiveList: () => void;
  onDeleteList: (id: string) => void;
  onClose: () => void;
}

const SavedListsSidebar: React.FC<SavedListsSidebarProps> = ({
  open,
  savedLists,
  activeListId,
  onLoadList,
  onClearActiveList,
  onDeleteList,
  onClose,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40"
          onClick={onClose}
          style={{ backdropFilter: 'blur(2px)' }}
        />
      )}

      {/* Sidebar */}
      <div className={`saved-lists-sidebar ${open ? 'open' : ''}`}>
        <div className="p-6">
          {/* Header */}
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              <h2 className="text-lg font-bold text-white">Saved Lists</h2>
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

          {/* Active list banner */}
          {activeListId && (
            <div className="mb-4 rounded-xl p-3"
              style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)' }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="pulse-dot" />
                  <span className="text-xs font-semibold" style={{ color: '#6ee7b7' }}>
                    Active: {savedLists.find((l) => l.id === activeListId)?.name}
                  </span>
                </div>
                <button
                  onClick={onClearActiveList}
                  className="rounded-md px-2 py-1 text-xs font-medium text-surface-400 transition hover:bg-surface-700 hover:text-white"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Lists */}
          {savedLists.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-surface-600">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              <p className="text-sm text-surface-400">No saved lists yet</p>
              <p className="text-xs text-surface-500">Use "Save Current Search" in the filter panel to create one.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {savedLists.map((list) => (
                <div
                  key={list.id}
                  className="group rounded-xl p-3 transition"
                  style={{
                    background: activeListId === list.id
                      ? 'rgba(99,102,241,0.12)' : 'rgba(30,30,58,0.5)',
                    border: `1px solid ${activeListId === list.id
                      ? 'rgba(99,102,241,0.3)' : 'rgba(99,102,241,0.1)'}`,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => onLoadList(list.id)}
                      className="flex-1 text-left"
                    >
                      <p className="text-sm font-semibold text-white">{list.name}</p>
                      <p className="mt-0.5 text-xs text-surface-400">
                        {list.leadIds.length} lead{list.leadIds.length !== 1 ? 's' : ''} · {list.createdAt}
                      </p>
                    </button>
                    <div className="flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                      {confirmDeleteId === list.id ? (
                        <>
                          <button
                            onClick={() => { onDeleteList(list.id); setConfirmDeleteId(null); }}
                            className="rounded-md px-2 py-1 text-xs font-bold"
                            style={{ background: 'rgba(251,113,133,0.15)', color: '#fda4af' }}
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md px-2 py-1 text-xs text-surface-400"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(list.id)}
                          className="rounded-lg p-1.5 text-surface-500 transition hover:bg-surface-700 hover:text-rose-400"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default SavedListsSidebar;
