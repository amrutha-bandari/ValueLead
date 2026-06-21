import type { Lead } from './leads';

export interface ScoringWeights {
  noWebsite: number;
  hasEmail: number;
  hasPhone: number;
  recentlyOpened: number;
}

export const DEFAULT_WEIGHTS: ScoringWeights = {
  noWebsite: 40,
  hasEmail: 20,
  hasPhone: 10,
  recentlyOpened: 30,
};

export interface ScoreBreakdownItem {
  rule: string;
  description: string;
  maxPoints: number;
  applied: boolean;
  pointsAwarded: number;
}

export interface ScoreResult {
  total: number;
  breakdown: ScoreBreakdownItem[];
}

function isWithinLastSixMonths(dateStr: string): boolean {
  const date = new Date(dateStr);
  const now = new Date();
  const sixMonthsAgo = new Date(now);
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  return date >= sixMonthsAgo && date <= now;
}

export function calculateLeadScore(
  lead: Lead,
  weights: ScoringWeights = DEFAULT_WEIGHTS
): ScoreResult {
  const breakdown: ScoreBreakdownItem[] = [];

  // Rule 1: No website → high-value prospect (needs digital presence)
  const noWebsite = !lead.websiteUrl || lead.websiteUrl.trim() === '';
  breakdown.push({
    rule: 'No Website',
    description: 'Business lacks a website — high-value prospect for digital services',
    maxPoints: weights.noWebsite,
    applied: noWebsite,
    pointsAwarded: noWebsite ? weights.noWebsite : 0,
  });

  // Rule 2: Has email → reachable lead
  const hasEmail = !!lead.email && lead.email.trim() !== '';
  breakdown.push({
    rule: 'Has Email',
    description: 'Lead has an email address for direct outreach',
    maxPoints: weights.hasEmail,
    applied: hasEmail,
    pointsAwarded: hasEmail ? weights.hasEmail : 0,
  });

  // Rule 3: Has phone → immediately contactable
  const hasPhone = !!lead.phone && lead.phone.trim() !== '';
  breakdown.push({
    rule: 'Has Phone',
    description: 'Lead has a phone number for immediate contact',
    maxPoints: weights.hasPhone,
    applied: hasPhone,
    pointsAwarded: hasPhone ? weights.hasPhone : 0,
  });

  // Rule 4: Recently opened → fresh business, eager to grow
  const recent = isWithinLastSixMonths(lead.dateOpened);
  breakdown.push({
    rule: 'Recently Opened',
    description: 'Business opened within the last 6 months — likely seeking growth',
    maxPoints: weights.recentlyOpened,
    applied: recent,
    pointsAwarded: recent ? weights.recentlyOpened : 0,
  });

  const total = breakdown.reduce((sum, item) => sum + item.pointsAwarded, 0);

  return { total, breakdown };
}
