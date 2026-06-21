import React from 'react';

interface NavbarProps {
  adminOpen: boolean;
  onToggleAdmin: () => void;
  onToggleSavedLists: () => void;
  onAddLead: () => void;
  onExportCSV: () => void;
  // Phase 3 props:
  viewMode: 'table' | 'map';
  onChangeViewMode: (mode: 'table' | 'map') => void;
  onToggleExtensionDrawer: () => void;
  extensionDrawerOpen: boolean;
  autoLoopActive: boolean;
  onToggleAutoLoop: () => void;
  // Phase 5 props:
  currentUser: { name: string; email: string } | null;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({
  adminOpen,
  onToggleAdmin,
  onToggleSavedLists,
  onAddLead,
  onExportCSV,
  viewMode,
  onChangeViewMode,
  onToggleExtensionDrawer,
  extensionDrawerOpen,
  autoLoopActive,
  onToggleAutoLoop,
  currentUser,
  onLogout,
}) => {
  return (
    <nav className="sticky top-0 z-40 w-full border-b border-surface-700/50"
      style={{
        background: 'linear-gradient(135deg, rgba(15,15,35,0.95) 0%, rgba(10,10,26,0.98) 100%)',
        backdropFilter: 'blur(20px)',
      }}
    >
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-6 py-3">
        
        {/* Brand & View Toggle */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ background: 'linear-gradient(135deg, #6366f1, #22d3ee)' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <h1 className="gradient-text text-2xl font-bold tracking-tight">
              ValueLead
            </h1>
          </div>

          {/* View Tab Selectors */}
          <div className="flex rounded-lg bg-surface-950 p-1 border border-surface-800">
            <button
              onClick={() => onChangeViewMode('table')}
              className={`flex items-center gap-1.5 rounded px-3 py-1 text-xs font-semibold transition ${
                viewMode === 'table'
                  ? 'bg-brand-600 text-white shadow'
                  : 'text-surface-400 hover:text-slate-200'
              }`}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3h18v18H3zM3 9h18M3 15h18M12 3v18" />
              </svg>
              Table View
            </button>
            <button
              onClick={() => onChangeViewMode('map')}
              className={`flex items-center gap-1.5 rounded px-3 py-1 text-xs font-semibold transition ${
                viewMode === 'map'
                  ? 'bg-brand-600 text-white shadow'
                  : 'text-surface-400 hover:text-slate-200'
              }`}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="10" r="3" />
                <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
              </svg>
              Map View
            </button>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center flex-wrap gap-3">
          
          {/* Background Loop Toggle Indicator */}
          <button
            onClick={onToggleAutoLoop}
            className={`flex items-center gap-2 rounded-xl px-3 py-1.5 border text-xs font-semibold transition ${
              autoLoopActive
                ? 'bg-emerald-950/20 border-emerald-500/25 text-emerald-400'
                : 'bg-surface-800 border-surface-700/50 text-surface-400'
            }`}
            title="Toggle 30-second automated search scraper simulation loop"
          >
            <span className={`h-2 w-2 rounded-full ${autoLoopActive ? 'bg-accent-emerald animate-pulse' : 'bg-surface-500'}`} />
            <span>Auto Search: {autoLoopActive ? 'ON (30s)' : 'PAUSED'}</span>
          </button>

          {/* Browser Extension Trigger */}
          <button
            onClick={onToggleExtensionDrawer}
            className={`vl-btn ${
              extensionDrawerOpen
                ? 'bg-brand-500/20 border-brand-500/40 text-brand-300'
                : 'vl-btn-ghost'
            }`}
            style={{ padding: '8px 14px', fontSize: '0.78rem' }}
            title="Launch Mock Chrome Extension Drawer"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22a7 7 0 0 0 7-7c0-2.96-1.5-6.5-7-12-5.5 5.5-7 9.04-7 12a7 7 0 0 0 7 7z" />
            </svg>
            <span>Browser Ext</span>
          </button>

          {/* Saved Lists */}
          <button
            onClick={onToggleSavedLists}
            className="vl-btn vl-btn-ghost"
            style={{ padding: '8px 14px', fontSize: '0.78rem' }}
            title="View saved search lists"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
            <span className="hidden sm:inline">Saved Lists</span>
          </button>

          {/* Add Lead */}
          <button
            onClick={onAddLead}
            className="vl-btn vl-btn-primary"
            style={{ padding: '8px 14px', fontSize: '0.78rem' }}
            title="Manually add a new lead"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span className="hidden sm:inline">Add Lead</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={onExportCSV}
            className="vl-btn vl-btn-export"
            style={{ padding: '8px 14px', fontSize: '0.78rem' }}
            title="Export current view as CSV"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {/* Admin toggle */}
          <button
            id="admin-toggle-btn"
            onClick={onToggleAdmin}
            className="vl-btn"
            style={{
              padding: '8px 14px',
              fontSize: '0.78rem',
              background: adminOpen
                ? 'linear-gradient(135deg, #f43f5e, #fb7185)'
                : 'linear-gradient(135deg, #4f46e5, #6366f1)',
              color: '#fff',
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {adminOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </>
              )}
            </svg>
            {adminOpen ? 'Close' : 'Admin'}
          </button>

          {/* User Avatar & Logout */}
          {currentUser && (
            <div className="flex items-center gap-2 ml-1 pl-3 border-l border-surface-700/50">
              <div className="user-avatar">
                {currentUser.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-white leading-tight">{currentUser.name}</p>
                <p className="text-[10px] text-surface-400 leading-tight">{currentUser.email}</p>
              </div>
              <button
                onClick={onLogout}
                className="rounded-lg p-1.5 text-surface-400 transition hover:bg-rose-950/40 hover:text-rose-400"
                title="Sign out"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
