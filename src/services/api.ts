/**
 * ValueLead API Service
 * Async CRUD layer wrapping localStorage for persistent lead management.
 * All operations are scoped to a userId for multi-user data isolation.
 */

import type { Lead, SavedList } from '../data/leads';
import type { ScoringWeights } from '../data/scoringEngine';

// ── Key Builders ─────────────────────────────────────────────

function leadsKey(userId: string): string {
  return `vl_leads_${userId}`;
}

function listsKey(userId: string): string {
  return `vl_lists_${userId}`;
}

function weightsKey(userId: string): string {
  return `vl_weights_${userId}`;
}

function seedFlagKey(userId: string): string {
  return `vl_seeded_${userId}`;
}

// ── Simulated Async Delay ────────────────────────────────────

function simulateDelay(ms: number = 80): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ── Leads CRUD ───────────────────────────────────────────────

export async function getLeads(userId: string): Promise<Lead[]> {
  await simulateDelay();
  try {
    const raw = localStorage.getItem(leadsKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveLeads(userId: string, leads: Lead[]): Promise<void> {
  await simulateDelay(40);
  localStorage.setItem(leadsKey(userId), JSON.stringify(leads));
}

// ── Saved Lists CRUD ─────────────────────────────────────────

export async function getSavedLists(userId: string): Promise<SavedList[]> {
  await simulateDelay();
  try {
    const raw = localStorage.getItem(listsKey(userId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveSavedLists(userId: string, lists: SavedList[]): Promise<void> {
  await simulateDelay(40);
  localStorage.setItem(listsKey(userId), JSON.stringify(lists));
}

// ── Scoring Weights CRUD ─────────────────────────────────────

export async function getWeights(userId: string): Promise<ScoringWeights | null> {
  await simulateDelay();
  try {
    const raw = localStorage.getItem(weightsKey(userId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveWeights(userId: string, weights: ScoringWeights): Promise<void> {
  await simulateDelay(40);
  localStorage.setItem(weightsKey(userId), JSON.stringify(weights));
}

// ── Seed Check ───────────────────────────────────────────────

export function isUserSeeded(userId: string): boolean {
  return localStorage.getItem(seedFlagKey(userId)) === 'true';
}

export function markUserSeeded(userId: string): void {
  localStorage.setItem(seedFlagKey(userId), 'true');
}
