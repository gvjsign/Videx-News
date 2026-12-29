import { Video, StrikeType, StrikeSeverity, StrikeStatus } from '../types';

export interface VideoStrikeInfo {
  hasStrike: boolean;
  strikeType: StrikeType | 'none';
  severity: StrikeSeverity | 'none';
  status: StrikeStatus | 'clean';
  badgeLabel: string;
  badgeColor: 'emerald' | 'red' | 'amber' | 'orange' | 'blue';
  claimant?: string;
  reason?: string;
  policyViolated?: string;
  impactOnChannel?: string;
  impactOnMonetization?: 'monetized' | 'ineligible' | 'shared_with_claimant';
  visibility?: 'public' | 'blocked_globally' | 'blocked_partially' | 'unlisted';
  issuedDate?: string;
  expiresDate?: string;
  daysRemaining?: number;
}

// Known strike mappings for default demo videos
export const KNOWN_VIDEO_STRIKES: Record<string, Partial<VideoStrikeInfo>> = {
  'v-investigation-1': {
    hasStrike: true,
    strikeType: 'copyright',
    severity: 'strike_1',
    status: 'active',
    badgeLabel: 'Strike 1 of 3 (Copyright)',
    badgeColor: 'red',
    claimant: 'Apex Global Media Rights LLC',
    reason: 'Unauthorized use of copyrighted sound recording and broadcast segment.',
    impactOnChannel: 'Upload restriction warning active. Live streaming limited for 7 days.',
    impactOnMonetization: 'ineligible',
    visibility: 'blocked_globally',
    issuedDate: '2026-08-12',
    expiresDate: '2026-11-10',
    daysRemaining: 72,
  },
  'v-27': {
    hasStrike: true,
    strikeType: 'copyright',
    severity: 'strike_1',
    status: 'active',
    badgeLabel: 'Strike 1 of 3 (Copyright)',
    badgeColor: 'red',
    claimant: 'Apex Global Media Rights LLC',
    reason: 'Unauthorized use of broadcast keynote audio track.',
    impactOnChannel: 'Upload restriction warning active. Live streaming limited.',
    impactOnMonetization: 'ineligible',
    visibility: 'blocked_globally',
    issuedDate: '2026-08-12',
    expiresDate: '2026-11-10',
    daysRemaining: 72,
  },
  'v-breaking-2': {
    hasStrike: true,
    strikeType: 'guidelines',
    severity: 'warning',
    status: 'active',
    badgeLabel: 'Warning (Guidelines)',
    badgeColor: 'orange',
    claimant: 'Videx Safety & Trust System',
    policyViolated: 'Violent & Graphic Content Policy',
    reason: 'Raw collision footage without sufficient journalistic context or age gate.',
    impactOnChannel: 'No penalty strike applied (Warning status). Complete Policy School to clear.',
    impactOnMonetization: 'ineligible',
    visibility: 'blocked_partially',
    issuedDate: '2026-07-28',
    expiresDate: '2026-10-26',
    daysRemaining: 57,
  },
  'v-32': {
    hasStrike: true,
    strikeType: 'guidelines',
    severity: 'warning',
    status: 'active',
    badgeLabel: 'Warning (Guidelines)',
    badgeColor: 'orange',
    claimant: 'Videx Safety & Trust System',
    policyViolated: 'Violent & Graphic Content Policy',
    reason: 'Sensitive scene footage flagged for age gating requirement.',
    impactOnChannel: 'First warning issued. No permanent strike.',
    impactOnMonetization: 'ineligible',
    visibility: 'blocked_partially',
    issuedDate: '2026-07-28',
    expiresDate: '2026-10-26',
    daysRemaining: 57,
  },
  'v-tech-weekly': {
    hasStrike: true,
    strikeType: 'content_id',
    severity: 'content_claim',
    status: 'active',
    badgeLabel: 'Content ID Claim',
    badgeColor: 'amber',
    claimant: 'ElectroBeats Audio Publishing Ltd.',
    reason: 'Automated Content ID audio match in background music.',
    impactOnChannel: 'No strike on your channel. Public visibility is unaffected.',
    impactOnMonetization: 'shared_with_claimant',
    visibility: 'public',
    issuedDate: '2026-08-01',
  },
  'v-48': {
    hasStrike: true,
    strikeType: 'content_id',
    severity: 'content_claim',
    status: 'active',
    badgeLabel: 'Content ID Claim',
    badgeColor: 'amber',
    claimant: 'ElectroBeats Audio Publishing Ltd.',
    reason: 'Automated Content ID match in background soundtrack.',
    impactOnChannel: 'No channel penalties. Ad revenue shared with claimant.',
    impactOnMonetization: 'shared_with_claimant',
    visibility: 'public',
    issuedDate: '2026-08-01',
  },
  'v-documentary-old': {
    hasStrike: false,
    strikeType: 'copyright',
    severity: 'none',
    status: 'resolved',
    badgeLabel: 'Resolved (Cleared)',
    badgeColor: 'blue',
    claimant: 'Solaris Visionary Films',
    reason: 'Claimant retracted DMCA claim after fair use journalistic review.',
    impactOnChannel: 'Strike removed. Full good standing restored.',
    impactOnMonetization: 'monetized',
    visibility: 'public',
    issuedDate: '2026-04-10',
  },
  'v-54': {
    hasStrike: false,
    strikeType: 'copyright',
    severity: 'none',
    status: 'resolved',
    badgeLabel: 'Resolved (Cleared)',
    badgeColor: 'blue',
    claimant: 'Solaris Visionary Films',
    reason: 'Claimant retracted DMCA notice after fair use journalistic review.',
    impactOnChannel: 'Strike removed. Full monetization restored.',
    impactOnMonetization: 'monetized',
    visibility: 'public',
    issuedDate: '2026-04-10',
  },
};

/**
 * Returns strike information and status for any given video.
 */
export function getVideoStrikeInfo(video: Video): VideoStrikeInfo {
  // Check known map
  if (KNOWN_VIDEO_STRIKES[video.id]) {
    const known = KNOWN_VIDEO_STRIKES[video.id];
    return {
      hasStrike: known.hasStrike ?? false,
      strikeType: known.strikeType || 'none',
      severity: known.severity || 'none',
      status: known.status || 'clean',
      badgeLabel: known.badgeLabel || 'Clean (0 Strikes)',
      badgeColor: known.badgeColor || 'emerald',
      claimant: known.claimant,
      reason: known.reason,
      policyViolated: known.policyViolated,
      impactOnChannel: known.impactOnChannel || 'Channel in good standing.',
      impactOnMonetization: known.impactOnMonetization || 'monetized',
      visibility: known.visibility || 'public',
      issuedDate: known.issuedDate,
      expiresDate: known.expiresDate,
      daysRemaining: known.daysRemaining,
    };
  }

  // Default clean state
  return {
    hasStrike: false,
    strikeType: 'none',
    severity: 'none',
    status: 'clean',
    badgeLabel: 'Clean (0 Strikes)',
    badgeColor: 'emerald',
    impactOnChannel: 'No active copyright strikes or guidelines warnings. Good standing.',
    impactOnMonetization: 'monetized',
    visibility: 'public',
  };
}
