import React, { useState } from 'react';
import type { Lead, LeadStatus } from '../data/leads';
import { ALL_STATUSES } from '../data/leads';

interface ManualLeadModalProps {
  onClose: () => void;
  onSave: (lead: Omit<Lead, 'id'>) => string | null; // returns error string or null
}

const ManualLeadModal: React.FC<ManualLeadModalProps> = ({ onClose, onSave }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [status, setStatus] = useState<LeadStatus>('New');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !category.trim() || !city.trim()) {
      setError('Name, Category, and City are required fields.');
      return;
    }

    const newLead: Omit<Lead, 'id'> = {
      name: name.trim(),
      category: category.trim(),
      city: city.trim(),
      phone: phone.trim(),
      email: email.trim(),
      websiteUrl: websiteUrl.trim(),
      socialMediaUrl: '',
      dateOpened: new Date().toISOString().split('T')[0],
      teamAssignment: 'Unassigned',
      status,
      notes: '',
    };

    const err = onSave(newLead);
    if (err) {
      setError(err);
    } else {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content glass-card mx-4 w-full max-w-lg p-0"
        onClick={(e) => e.stopPropagation()}
        style={{ border: '1px solid rgba(99,102,241,0.25)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-surface-700/50 p-5">
          <div>
            <h2 className="text-lg font-bold text-white">Add New Lead</h2>
            <p className="text-xs text-surface-400">Manually enter a new business lead</p>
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5">
          {error && (
            <div className="mb-4 rounded-xl p-3"
              style={{ background: 'rgba(251,113,133,0.1)', border: '1px solid rgba(251,113,133,0.25)' }}
            >
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fb7185" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <p className="text-sm font-medium text-rose-300">{error}</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {/* Business Name */}
            <div>
              <label htmlFor="new-lead-name" className="mb-1 block text-xs font-medium text-surface-400">
                Business Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="new-lead-name"
                type="text"
                className="vl-input"
                placeholder="e.g. Royal Café"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>

            {/* Category + City */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-lead-category" className="mb-1 block text-xs font-medium text-surface-400">
                  Category <span className="text-rose-400">*</span>
                </label>
                <input
                  id="new-lead-category"
                  type="text"
                  className="vl-input"
                  placeholder="e.g. Restaurant"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="new-lead-city" className="mb-1 block text-xs font-medium text-surface-400">
                  City <span className="text-rose-400">*</span>
                </label>
                <input
                  id="new-lead-city"
                  type="text"
                  className="vl-input"
                  placeholder="e.g. Mumbai"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
            </div>

            {/* Phone + Email */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-lead-phone" className="mb-1 block text-xs font-medium text-surface-400">
                  Phone
                </label>
                <input
                  id="new-lead-phone"
                  type="text"
                  className="vl-input"
                  placeholder="+91 98xxx xxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="new-lead-email" className="mb-1 block text-xs font-medium text-surface-400">
                  Email
                </label>
                <input
                  id="new-lead-email"
                  type="email"
                  className="vl-input"
                  placeholder="contact@business.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {/* Website */}
            <div>
              <label htmlFor="new-lead-website" className="mb-1 block text-xs font-medium text-surface-400">
                Website URL
              </label>
              <input
                id="new-lead-website"
                type="text"
                className="vl-input"
                placeholder="https://business.com"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
              />
            </div>

            {/* Status */}
            <div>
              <label htmlFor="new-lead-status" className="mb-1 block text-xs font-medium text-surface-400">
                Initial Status
              </label>
              <select
                id="new-lead-status"
                className="vl-select w-full"
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5 flex items-center gap-3">
            <button type="submit" className="vl-btn vl-btn-primary flex-1 justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add Lead to ValueLead
            </button>
            <button type="button" onClick={onClose} className="vl-btn vl-btn-ghost">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ManualLeadModal;
