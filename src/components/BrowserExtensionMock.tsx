import React, { useState } from 'react';
import type { Lead } from '../data/leads';

interface BrowserExtensionMockProps {
  open: boolean;
  onClose: () => void;
  onAddLead: (leadData: Omit<Lead, 'id'>) => string | null;
}

const BrowserExtensionMock: React.FC<BrowserExtensionMockProps> = ({ open, onClose, onAddLead }) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleExtract = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setErrorMsg('Please enter a valid website or profile URL.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    // Simulate extraction delay of 1.2 seconds
    setTimeout(() => {
      const urlLower = url.toLowerCase().trim();
      let extracted: Omit<Lead, 'id'>;

      if (urlLower.includes('barberlounge') || urlLower.includes('barber')) {
        extracted = {
          name: 'The Barber Lounge',
          category: 'Salon',
          city: 'Pune',
          phone: '+91 98502 88990',
          email: 'info@barberlounge.in',
          websiteUrl: 'https://barberlounge.in',
          socialMediaUrl: url,
          dateOpened: new Date().toISOString().split('T')[0],
          teamAssignment: 'Sarah',
          status: 'New',
          notes: 'Extracted automatically via ValueLead browser extension.',
        };
      } else if (urlLower.includes('spice') || urlLower.includes('kitchen') || urlLower.includes('restaurant')) {
        extracted = {
          name: 'Spice & Curry Express',
          category: 'Restaurant',
          city: 'Mumbai',
          phone: '+91 98200 11223',
          email: 'contact@spicecurry.in',
          websiteUrl: 'https://spicecurry.in',
          socialMediaUrl: url.includes('instagram.com') || url.includes('facebook.com') ? url : '',
          dateOpened: new Date().toISOString().split('T')[0],
          teamAssignment: 'Alex',
          status: 'New',
          notes: 'Fresh dining lead extracted from web directory.',
        };
      } else if (urlLower.includes('fit') || urlLower.includes('gym') || urlLower.includes('power')) {
        extracted = {
          name: 'PowerPulse Gym',
          category: 'Gym',
          city: 'Bangalore',
          phone: '+91 99000 88776',
          email: 'fit@powerpulse.in',
          websiteUrl: 'https://powerpulse.in',
          socialMediaUrl: url,
          dateOpened: new Date().toISOString().split('T')[0],
          teamAssignment: 'John',
          status: 'New',
          notes: 'Gym lead extracted via extension.',
        };
      } else {
        // General fallback parsing
        let domain = 'example.com';
        try {
          const cleanUrl = url.replace(/^(https?:\/\/)?(www\.)?/, '');
          const parts = cleanUrl.split('/');
          if (parts[0]) {
            domain = parts[0];
          }
        } catch (err) {
          // Keep default
        }

        const cleanName = domain
          .replace(/\.[a-z]+$/i, '')
          .split(/[.-]/)
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

        const categories = ['Restaurant', 'Salon', 'Gym', 'Boutique', 'Bakery', 'Clinic'];
        const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Jaipur', 'Pune', 'Hyderabad', 'Chennai'];
        const randomCategory = categories[Math.floor(Math.random() * categories.length)];
        const randomCity = cities[Math.floor(Math.random() * cities.length)];
        const randomTeam = ['Alex', 'Sarah', 'John'][Math.floor(Math.random() * 3)];

        extracted = {
          name: cleanName || 'New Web Lead',
          category: randomCategory,
          city: randomCity,
          phone: '',
          email: `info@${domain}`,
          websiteUrl: url.startsWith('http') ? url : `https://${url}`,
          socialMediaUrl: '',
          dateOpened: new Date().toISOString().split('T')[0],
          teamAssignment: randomTeam,
          status: 'New',
          notes: `Imported from URL: ${url}`,
        };
      }

      const duplicateError = onAddLead(extracted);
      setLoading(false);

      if (duplicateError) {
        setErrorMsg(duplicateError);
      } else {
        setUrl('');
        onClose();
      }
    }, 1200);
  };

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

      {/* Floating Side Drawer Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-[380px] max-w-[90vw] border-l border-surface-700/50 shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{
          background: 'linear-gradient(180deg, #0d0d1e 0%, #080814 100%)',
          zIndex: 60,
        }}
      >
        <div className="flex h-full flex-col">
          {/* Extension Chrome Border Bar */}
          <div className="flex items-center gap-2 border-b border-surface-800 bg-surface-900 px-4 py-3">
            {/* Red/Yellow/Green close controls */}
            <div className="flex gap-1.5">
              <button onClick={onClose} className="h-3 w-3 rounded-full bg-rose-500 hover:bg-rose-600 transition" title="Close" />
              <div className="h-3 w-3 rounded-full bg-amber-500" />
              <div className="h-3 w-3 rounded-full bg-emerald-500" />
            </div>
            {/* Address Bar mock */}
            <div className="ml-2 flex-1 rounded-md bg-surface-950 px-3 py-1 text-center font-mono text-[10px] text-surface-400 truncate">
              chrome-extension://valuelead-extractor/popup.html
            </div>
          </div>

          {/* Extension Interface Header */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-brand-900/40 to-brand-800/40 p-5 border-b border-brand-500/20">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">ValueLead Scraper Extractor</h2>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-accent-emerald animate-pulse" />
                <span className="text-[10px] font-medium text-surface-400">Extension Active v1.2</span>
              </div>
            </div>
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-5">
            <p className="mb-5 text-xs leading-relaxed text-slate-300">
              Scrape directory listings, business profiles, or contact cards in one click. Paste any business profile or social url below to automatically pull it as a qualified dashboard lead.
            </p>

            <form onSubmit={handleExtract} className="space-y-4">
              <div>
                <label htmlFor="url-input" className="mb-2 block text-xs font-semibold text-slate-200">
                  Target Website / Profile URL
                </label>
                <div className="relative">
                  <input
                    id="url-input"
                    type="text"
                    className="vl-input pl-10"
                    placeholder="e.g. instagram.com/barberlounge"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={loading}
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </div>
                </div>
                {errorMsg && (
                  <p className="mt-2 text-xs text-accent-rose font-medium">
                    ⚠️ {errorMsg}
                  </p>
                )}
              </div>

              {/* Extraction Options Checklist */}
              <div className="rounded-xl border border-surface-800 bg-surface-900/30 p-4 space-y-2.5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-surface-400 mb-1">
                  Extraction Scope:
                </span>
                <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input type="checkbox" defaultChecked className="accent-brand-500" />
                  <span>Parse Company Name & Category</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input type="checkbox" defaultChecked className="accent-brand-500" />
                  <span>Locate Contact Channels (Phone/Email)</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input type="checkbox" defaultChecked className="accent-brand-500" />
                  <span>Verify Active Website Presence</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="vl-btn vl-btn-primary w-full justify-center text-center font-bold"
              >
                {loading ? (
                  <>
                    <svg className="h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Extracting Opportunities...</span>
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                    </svg>
                    <span>Extract & Score Lead</span>
                  </>
                )}
              </button>
            </form>

            {/* Scraper Stats Mock */}
            <div className="mt-8 border-t border-surface-800 pt-5 text-center">
              <span className="text-[10px] text-surface-500">
                Developed for the ValueLead Suite. Synced securely to your local user database.
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BrowserExtensionMock;
