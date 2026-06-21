import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { MOCK_LEADS, DEFAULT_SAVED_LISTS } from './data/leads';
import type { Lead, LeadStatus, SavedList } from './data/leads';
import { calculateLeadScore, DEFAULT_WEIGHTS } from './data/scoringEngine';
import type { ScoringWeights } from './data/scoringEngine';

// Services
import { getCurrentUser, logout as authLogout } from './services/auth';
import type { VLUser } from './services/auth';
import * as api from './services/api';

// Components
import AuthScreen from './components/AuthScreen';
import Navbar from './components/Navbar';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import ConversionAnalytics from './components/ConversionAnalytics';
import LeadSourceInput from './components/LeadSourceInput';
import FilterBar from './components/FilterBar';
import type { SortOption } from './components/FilterBar';
import LeadTable from './components/LeadTable';
import ScoreBreakdownModal from './components/ScoreBreakdownModal';
import AdminPanel from './components/AdminPanel';
import SavedListsSidebar from './components/SavedListsSidebar';
import ManualLeadModal from './components/ManualLeadModal';
import ToastAlert from './components/ToastAlert';
import type { ToastData } from './components/ToastAlert';
import MapView from './components/MapView';
import BrowserExtensionMock from './components/BrowserExtensionMock';

// AI Suggestion Template Builder
function generateOutreachEmail(lead: Lead): string {
  const name = lead.name;
  const city = lead.city;
  const category = lead.category.toLowerCase();
  
  if (!lead.websiteUrl) {
    return `Subject: Transforming digital client acquisition for ${name} in ${city} 🚀

Hi Team at ${name},

I noticed your ${category} business in ${city} is highly rated by locals, but currently lacks an active website. In a digital-first marketplace, a web presence is critical for scaling bookings and appearing on Google Local search queries.

At ValueLead, we build high-converting landing pages tailored for ${category} businesses. We put together a quick outline of what a modern site for ${name} could look like, which would typically boost online inquiries by 30-40%.

Would you be open to a quick 5-minute call this week to look over the custom outline?

Best regards,
[Your Name]
Outreach Partner | ValueLead
[Your Phone Number]`;
  }

  return `Subject: Client acquisition audit & website optimization for ${name} 📈

Hi Team at ${name},

I recently visited ${lead.websiteUrl.replace(/^https?:\/\/(www\.)?/, '')} and wanted to commend you on your brand's presence in ${city}.

While evaluating local ${category} providers, we found 2 simple search optimizations that could help ${name} rank above competitors in local searches.

Our design team put together a quick, complimentary mini-audit detailing how you can implement these fixes to drive more organic traffic.

Are you available for a brief chat on Wednesday at 2 PM to go over these findings?

Best regards,
[Your Name]
Growth Consultant | ValueLead
[Your Phone Number]`;
}

function App() {
  // ── Auth State ──────────────────────────────────────────────
  const [currentUser, setCurrentUser] = useState<VLUser | null>(() => getCurrentUser());
  const [appReady, setAppReady] = useState(false);

  // ── Core State ──────────────────────────────────────────────
  const [leads, setLeads] = useState<Lead[]>([]);
  const [weights, setWeights] = useState<ScoringWeights>({ ...DEFAULT_WEIGHTS });
  const [categoryFilter, setCategoryFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('score-desc');
  const [adminOpen, setAdminOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  // ── Feature State ───────────────────────────────────────────
  const [savedLists, setSavedLists] = useState<SavedList[]>([]);
  const [activeListId, setActiveListId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [manualLeadOpen, setManualLeadOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  // ── Phase 3 Advanced States ─────────────────────────────────
  const [viewMode, setViewMode] = useState<'table' | 'map'>('table');
  const [extensionDrawerOpen, setExtensionDrawerOpen] = useState(false);
  const [autoLoopActive, setAutoLoopActive] = useState(true);
  const [pushingCrmIds, setPushingCrmIds] = useState<Record<number, boolean>>({});
  const [enrichingLeadIds, setEnrichingLeadIds] = useState<Record<number, boolean>>({});
  const [selectedRowLeadId, setSelectedRowLeadId] = useState<number | null>(null);

  // ── Persistence tracking refs (prevent saves during initial load) ──
  const isLoadingData = useRef(true);
  const hasLoadedOnce = useRef(false);

  // ── Toast Helpers ───────────────────────────────────────────
  const addToast = useCallback((message: string, type: ToastData['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── Auth Handlers ───────────────────────────────────────────
  const handleAuthenticated = useCallback((user: VLUser) => {
    setCurrentUser(user);
    setAppReady(false);
    hasLoadedOnce.current = false;
  }, []);

  const handleLogout = useCallback(() => {
    authLogout();
    setCurrentUser(null);
    setLeads([]);
    setSavedLists([]);
    setWeights({ ...DEFAULT_WEIGHTS });
    setAppReady(false);
    hasLoadedOnce.current = false;
    isLoadingData.current = true;
  }, []);

  // ── Load User Data on Auth ──────────────────────────────────
  useEffect(() => {
    if (!currentUser || hasLoadedOnce.current) return;

    isLoadingData.current = true;
    hasLoadedOnce.current = true;

    const loadData = async () => {
      const isNewUser = !api.isUserSeeded(currentUser.id);

      if (isNewUser) {
        // First login: seed with mock data + default saved lists
        const seedLeads = MOCK_LEADS.map((l) => ({ ...l }));
        const seedLists = DEFAULT_SAVED_LISTS.map((l) => ({
          ...l,
          id: `${l.id}-${currentUser.id}`,
          leadIds: [...l.leadIds],
        }));

        await api.saveLeads(currentUser.id, seedLeads);
        await api.saveSavedLists(currentUser.id, seedLists);
        await api.saveWeights(currentUser.id, DEFAULT_WEIGHTS);
        api.markUserSeeded(currentUser.id);

        setLeads(seedLeads);
        setSavedLists(seedLists);
        setWeights({ ...DEFAULT_WEIGHTS });
      } else {
        // Returning user: load their persisted data
        const [userLeads, userLists, userWeights] = await Promise.all([
          api.getLeads(currentUser.id),
          api.getSavedLists(currentUser.id),
          api.getWeights(currentUser.id),
        ]);

        setLeads(userLeads.length > 0 ? userLeads : [...MOCK_LEADS]);
        setSavedLists(userLists);
        if (userWeights) setWeights(userWeights);
      }

      // Small delay to ensure state is settled before enabling persistence saves
      setTimeout(() => {
        isLoadingData.current = false;
        setAppReady(true);
      }, 200);
    };

    loadData();
  }, [currentUser]);

  // ── Auto-Persist: Leads ─────────────────────────────────────
  useEffect(() => {
    if (!currentUser || isLoadingData.current || !appReady) return;
    api.saveLeads(currentUser.id, leads);
  }, [leads, currentUser, appReady]);

  // ── Auto-Persist: Saved Lists ───────────────────────────────
  useEffect(() => {
    if (!currentUser || isLoadingData.current || !appReady) return;
    api.saveSavedLists(currentUser.id, savedLists);
  }, [savedLists, currentUser, appReady]);

  // ── Auto-Persist: Weights ───────────────────────────────────
  useEffect(() => {
    if (!currentUser || isLoadingData.current || !appReady) return;
    api.saveWeights(currentUser.id, weights);
  }, [weights, currentUser, appReady]);

  // ── Background Scraper Simulation Loop ──────────────────────
  useEffect(() => {
    if (!autoLoopActive) return;
    
    const interval = setInterval(() => {
      addToast(
        'Scheduled Search Match: 2 new leads found! Dispatched automated ValueLead alerts via Email and WhatsApp/Telegram.',
        'success'
      );
    }, 30000);

    return () => clearInterval(interval);
  }, [autoLoopActive, addToast]);

  // ── Push to CRM Simulated Async Callback ────────────────────
  const handlePushToCrm = useCallback((leadId: number) => {
    setPushingCrmIds((prev) => ({ ...prev, [leadId]: true }));
    
    setTimeout(() => {
      setPushingCrmIds((prev) => ({ ...prev, [leadId]: false }));
      addToast(
        'Success: Lead record synced via API webhook to Saasum CRM pipeline.',
        'success'
      );
    }, 1000);
  }, [addToast]);

  // ── Enrich Data Callback (Shuffle Animation) ────────────────
  const handleEnrichLead = useCallback((leadId: number) => {
    setEnrichingLeadIds((prev) => ({ ...prev, [leadId]: true }));

    setTimeout(() => {
      setLeads((prev) =>
        prev.map((l) => {
          if (l.id !== leadId) return l;

          let headcount = '8–15 employees';
          let revenue = '₹25L – ₹40L / yr';
          
          if (l.category === 'Restaurant') {
            headcount = '20–45 employees';
            revenue = '₹1.5Cr – ₹2.5Cr / yr';
          } else if (l.category === 'Clinic') {
            headcount = '12–25 employees';
            revenue = '₹90L – ₹1.8Cr / yr';
          } else if (l.category === 'Gym') {
            headcount = '15–30 employees';
            revenue = '₹50L – ₹1.1Cr / yr';
          } else if (l.category === 'Salon') {
            headcount = '5–12 employees';
            revenue = '₹18L – ₹30L / yr';
          } else if (l.category === 'Bakery') {
            headcount = '6–10 employees';
            revenue = '₹15L – ₹28L / yr';
          }

          return {
            ...l,
            estimatedHeadcount: headcount,
            annualRevenue: revenue,
          };
        })
      );
      setEnrichingLeadIds((prev) => ({ ...prev, [leadId]: false }));
      addToast(`Lead metadata enriched successfully!`, 'success');
    }, 800);
  }, [addToast]);

  // ── Assign Team Member Dropdown Connector ───────────────────
  const handleTeamAssignChange = useCallback((leadId: number, team: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, teamAssignment: team } : l))
    );
    const targetLead = leads.find((l) => l.id === leadId);
    addToast(
      `Assigned lead "${targetLead?.name || 'Business'}" to team member: ${team}`,
      'info'
    );
  }, [leads, addToast]);

  // ── Computed: Scores ────────────────────────────────────────
  const scoreMap = useMemo(() => {
    const map = new Map<number, ReturnType<typeof calculateLeadScore>>();
    leads.forEach((lead) => {
      map.set(lead.id, calculateLeadScore(lead, weights));
    });
    return map;
  }, [leads, weights]);

  // ── Computed: Selected Lead for outreach suggestion ─────────
  const selectedRowLead = useMemo(() => {
    return leads.find((l) => l.id === selectedRowLeadId) || null;
  }, [leads, selectedRowLeadId]);

  // ── Computed: Filtered + Sorted Leads ───────────────────────
  const processedLeads = useMemo(() => {
    let result = [...leads];

    // If a saved list is active, restrict to those IDs
    if (activeListId) {
      const activeList = savedLists.find((l) => l.id === activeListId);
      if (activeList) {
        const idSet = new Set(activeList.leadIds);
        result = result.filter((l) => idSet.has(l.id));
      }
    }

    // Filter by category
    if (categoryFilter.trim()) {
      const q = categoryFilter.toLowerCase().trim();
      result = result.filter((l) => l.category.toLowerCase().includes(q));
    }

    // Filter by city
    if (cityFilter.trim()) {
      const q = cityFilter.toLowerCase().trim();
      result = result.filter((l) => l.city.toLowerCase().includes(q));
    }

    // Sort
    switch (sortBy) {
      case 'score-desc':
        result.sort((a, b) => (scoreMap.get(b.id)?.total ?? 0) - (scoreMap.get(a.id)?.total ?? 0));
        break;
      case 'score-asc':
        result.sort((a, b) => (scoreMap.get(a.id)?.total ?? 0) - (scoreMap.get(b.id)?.total ?? 0));
        break;
      case 'category':
        result.sort((a, b) => a.category.localeCompare(b.category));
        break;
      case 'city':
        result.sort((a, b) => a.city.localeCompare(b.city));
        break;
    }

    return result;
  }, [leads, categoryFilter, cityFilter, sortBy, scoreMap, activeListId, savedLists]);

  // ── Handler: Status Change ──────────────────────────────────
  const handleStatusChange = useCallback((leadId: number, status: LeadStatus) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status } : l))
    );
    addToast(`Status updated to "${status}"`, 'info');
  }, [addToast]);

  // ── Handler: Notes Change ──────────────────────────────────
  const handleNotesChange = useCallback((leadId: number, notes: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, notes } : l))
    );
  }, []);

  // ── Handler: Score Click ────────────────────────────────────
  const handleScoreClick = (lead: Lead) => {
    setSelectedLead(lead);
  };

  // ── Handler: Delete Lead ────────────────────────────────────
  const handleDeleteLead = useCallback((leadId: number) => {
    const target = leads.find((l) => l.id === leadId);
    setLeads((prev) => prev.filter((l) => l.id !== leadId));
    
    // Also remove from saved lists
    setSavedLists((prev) =>
      prev.map((list) => ({
        ...list,
        leadIds: list.leadIds.filter((id) => id !== leadId),
      }))
    );

    // Clear selected row if deleted
    if (selectedRowLeadId === leadId) {
      setSelectedRowLeadId(null);
    }

    addToast(`Lead "${target?.name || 'Business'}" permanently deleted`, 'warning');
  }, [leads, selectedRowLeadId, addToast]);

  // ── Handler: Save Search as List ────────────────────────────
  const handleSaveSearch = useCallback((name: string) => {
    const currentIds = processedLeads.map((l) => l.id);
    const newList: SavedList = {
      id: `list-${Date.now()}`,
      name,
      leadIds: currentIds,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };
    setSavedLists((prev) => [newList, ...prev]);
    addToast(`List "${name}" saved with ${currentIds.length} leads`, 'success');
  }, [processedLeads, addToast]);

  // ── Handler: Load Saved List ────────────────────────────────
  const handleLoadList = useCallback((id: string) => {
    setActiveListId(id);
    setCategoryFilter('');
    setCityFilter('');
    const list = savedLists.find((l) => l.id === id);
    if (list) {
      addToast(`Loaded list "${list.name}"`, 'info');
    }
  }, [savedLists, addToast]);

  // ── Handler: Clear Active List ──────────────────────────────
  const handleClearActiveList = useCallback(() => {
    setActiveListId(null);
    addToast('Active list cleared — showing all leads', 'info');
  }, [addToast]);

  // ── Handler: Delete Saved List ──────────────────────────────
  const handleDeleteList = useCallback((id: string) => {
    setSavedLists((prev) => prev.filter((l) => l.id !== id));
    if (activeListId === id) setActiveListId(null);
    addToast('List deleted', 'info');
  }, [activeListId, addToast]);

  // ── Handler: Add Manual Lead ────────────────────────────────
  const handleAddLead = useCallback((leadData: Omit<Lead, 'id'>): string | null => {
    // Duplicate detection: same name + same city
    const duplicate = leads.find(
      (l) =>
        l.name.toLowerCase().trim() === leadData.name.toLowerCase().trim() &&
        l.city.toLowerCase().trim() === leadData.city.toLowerCase().trim()
    );

    if (duplicate) {
      addToast('Warning: Duplicate Lead Detected in ValueLead!', 'warning');
      return 'Warning: Duplicate Lead Detected in ValueLead!';
    }

    const maxId = leads.reduce((max, l) => Math.max(max, l.id), 0);
    const newLead: Lead = { ...leadData, id: maxId + 1 };
    setLeads((prev) => [...prev, newLead]);
    addToast(`Lead "${newLead.name}" added successfully!`, 'success');
    return null;
  }, [leads, addToast]);

  // ── Handler: Export CSV ─────────────────────────────────────
  const handleExportCSV = useCallback(() => {
    const headers = [
      'ID', 'Business Name', 'Category', 'City', 'Phone', 'Email',
      'Website', 'Social Media', 'Date Opened', 'Team', 'Status', 'Score', 'Notes',
      'Employees', 'Revenue',
    ];

    const escapeCSV = (val: string) => {
      if (val.includes(',') || val.includes('"') || val.includes('\n')) {
        return `"${val.replace(/"/g, '""')}"`;
      }
      return val;
    };

    const rows = processedLeads.map((lead) => {
      const score = scoreMap.get(lead.id)?.total ?? 0;
      return [
        String(lead.id),
        escapeCSV(lead.name),
        escapeCSV(lead.category),
        escapeCSV(lead.city),
        escapeCSV(lead.phone),
        escapeCSV(lead.email),
        escapeCSV(lead.websiteUrl),
        escapeCSV(lead.socialMediaUrl),
        lead.dateOpened,
        escapeCSV(lead.teamAssignment),
        lead.status,
        String(score),
        escapeCSV(lead.notes),
        escapeCSV(lead.estimatedHeadcount || ''),
        escapeCSV(lead.annualRevenue || ''),
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ValueLead_Export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    addToast(`Exported ${processedLeads.length} leads to CSV`, 'success');
  }, [processedLeads, scoreMap, addToast]);

  // ── Computed helpers ────────────────────────────────────────
  const hasActiveFilters = categoryFilter.trim() !== '' || cityFilter.trim() !== '';

  // ── Auth Gate: Show login screen if not authenticated ───────
  if (!currentUser) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  // ── Loading State ───────────────────────────────────────────
  if (!appReady) {
    return (
      <div className="auth-screen">
        <div className="auth-bg-orb auth-bg-orb-1" />
        <div className="auth-bg-orb auth-bg-orb-2" />
        <div className="flex flex-col items-center gap-4" style={{ zIndex: 2 }}>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{ background: 'linear-gradient(135deg, #6366f1, #22d3ee)' }}
          >
            <svg className="h-7 w-7 animate-spin text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-surface-300">Loading your workspace...</p>
          <p className="text-xs text-surface-500">Welcome back, {currentUser.name}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar
        adminOpen={adminOpen}
        onToggleAdmin={() => setAdminOpen(!adminOpen)}
        onToggleSavedLists={() => setSidebarOpen(!sidebarOpen)}
        onAddLead={() => setManualLeadOpen(true)}
        onExportCSV={handleExportCSV}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onToggleExtensionDrawer={() => setExtensionDrawerOpen(!extensionDrawerOpen)}
        extensionDrawerOpen={extensionDrawerOpen}
        autoLoopActive={autoLoopActive}
        onToggleAutoLoop={() => setAutoLoopActive(!autoLoopActive)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Active list banner */}
        {activeListId && (
          <div className="mb-4 flex items-center gap-3 rounded-xl p-3"
            style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
            <span className="text-sm font-medium text-brand-300">
              Viewing saved list: <strong>{savedLists.find((l) => l.id === activeListId)?.name}</strong>
            </span>
            <button
              onClick={handleClearActiveList}
              className="ml-auto rounded-lg px-3 py-1 text-xs font-medium text-surface-400 transition hover:bg-surface-700 hover:text-white"
              style={{ border: '1px solid rgba(99,102,241,0.15)' }}
            >
              × Clear
            </button>
          </div>
        )}

        {/* Analytics + Lead Source row */}
        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Stacking the main Analytics with conversion statistics */}
          <div className="flex flex-col gap-6">
            <AnalyticsDashboard leads={leads} />
            <ConversionAnalytics leads={leads} scores={scoreMap} />
          </div>

          <div className="flex flex-col gap-6">
            <LeadSourceInput
              categoryFilter={categoryFilter}
              cityFilter={cityFilter}
              onCategoryChange={setCategoryFilter}
              onCityChange={setCityFilter}
              onSaveSearch={handleSaveSearch}
              hasActiveFilters={hasActiveFilters}
            />
            {/* Quick stats cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="glass-card flex flex-col items-center justify-center p-4">
                <span className="text-2xl font-extrabold gradient-text">
                  {processedLeads.filter((l) => (scoreMap.get(l.id)?.total ?? 0) >= 70).length}
                </span>
                <span className="mt-1 text-xs text-surface-400">High Score</span>
              </div>
              <div className="glass-card flex flex-col items-center justify-center p-4">
                <span className="text-2xl font-extrabold" style={{ color: '#fbbf24' }}>
                  {processedLeads.filter((l) => l.status === 'New').length}
                </span>
                <span className="mt-1 text-xs text-surface-400">New Leads</span>
              </div>
              <div className="glass-card flex flex-col items-center justify-center p-4">
                <span className="text-2xl font-extrabold" style={{ color: '#34d399' }}>
                  {processedLeads.filter((l) => l.status === 'Won' || l.status === 'Converted').length}
                </span>
                <span className="mt-1 text-xs text-surface-400">Won / Converted</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mb-4">
          <FilterBar
            sortBy={sortBy}
            onSortChange={setSortBy}
            totalShown={processedLeads.length}
            totalAll={leads.length}
          />
        </div>

        {/* Main View Mode Toggle */}
        {viewMode === 'table' ? (
          <LeadTable
            leads={processedLeads}
            scores={scoreMap}
            onScoreClick={handleScoreClick}
            onStatusChange={handleStatusChange}
            onNotesChange={handleNotesChange}
            onTeamAssignChange={handleTeamAssignChange}
            onPushToCrm={handlePushToCrm}
            pushingCrmIds={pushingCrmIds}
            onEnrichLead={handleEnrichLead}
            enrichingLeadIds={enrichingLeadIds}
            onRowClick={(lead) => setSelectedRowLeadId(lead.id)}
            selectedRowLeadId={selectedRowLeadId}
            onDeleteLead={handleDeleteLead}
          />
        ) : (
          <MapView leads={processedLeads} scores={scoreMap} />
        )}

        {/* AI Outreach Suggestions Box */}
        {selectedRowLead && (
          <div className="mt-6 glass-card p-6 border-brand-500/30 bg-brand-950/5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🤖</span>
                <div>
                  <h3 className="text-base font-bold text-white">AI Outreach Suggestion Box</h3>
                  <p className="text-xs text-surface-400 font-medium">
                    Personalized outreach copy generated for: <strong className="text-brand-300">{selectedRowLead.name}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(generateOutreachEmail(selectedRowLead));
                  addToast('Outreach template copied to clipboard!', 'success');
                }}
                className="vl-btn vl-btn-ghost text-xs"
                style={{ padding: '6px 12px' }}
              >
                📋 Copy Template
              </button>
            </div>
            
            <div className="rounded-xl border border-surface-700 bg-surface-900/60 p-4 font-mono text-xs leading-relaxed text-slate-300 max-h-[320px] overflow-y-auto whitespace-pre-wrap">
              {generateOutreachEmail(selectedRowLead)}
            </div>
          </div>
        )}
      </main>

      {/* Score Breakdown Modal */}
      {selectedLead && scoreMap.get(selectedLead.id) && (
        <ScoreBreakdownModal
          lead={selectedLead}
          scoreResult={scoreMap.get(selectedLead.id)!}
          onClose={() => setSelectedLead(null)}
        />
      )}

      {/* Manual Lead Entry Modal */}
      {manualLeadOpen && (
        <ManualLeadModal
          onClose={() => setManualLeadOpen(false)}
          onSave={handleAddLead}
        />
      )}

      {/* Admin Panel */}
      <AdminPanel
        open={adminOpen}
        weights={weights}
        onWeightsChange={setWeights}
        onClose={() => setAdminOpen(false)}
      />

      {/* Saved Lists Sidebar */}
      <SavedListsSidebar
        open={sidebarOpen}
        savedLists={savedLists}
        activeListId={activeListId}
        onLoadList={handleLoadList}
        onClearActiveList={handleClearActiveList}
        onDeleteList={handleDeleteList}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Browser Extension Mock Window Drawer */}
      <BrowserExtensionMock
        open={extensionDrawerOpen}
        onClose={() => setExtensionDrawerOpen(false)}
        onAddLead={handleAddLead}
      />

      {/* Toast Notifications */}
      <ToastAlert toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
