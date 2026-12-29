import { NewsEvent, Channel } from '../types';
import { INITIAL_NEWS_EVENTS } from '../data/newsEventsData';

const STORAGE_KEY = 'videx_news_events';
export const EVENTS_UPDATED_EVENT = 'videx_news_events_updated';

/**
 * Parses any date string to standard YYYY-MM-DD format
 */
export function parseAnyDateToISO(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  const parsed = Date.parse(trimmed);
  if (!isNaN(parsed)) {
    const d = new Date(parsed);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  return trimmed;
}

/**
 * Determines whether an event is in the past (Archive)
 */
export function isEventArchive(ev: NewsEvent, baseTodayTimestamp?: number): boolean {
  if (ev.status === 'archive') return true;
  if (ev.status === 'live') return false;
  const today = baseTodayTimestamp ?? new Date(new Date().setHours(0, 0, 0, 0)).getTime();
  const eventDateMs = new Date(`${parseAnyDateToISO(ev.date)}T00:00:00Z`).getTime();
  return !isNaN(eventDateMs) && eventDateMs < today;
}

/**
 * Determines whether an event is currently Live
 */
export function isEventLive(ev: NewsEvent): boolean {
  return ev.status === 'live';
}

/**
 * Determines whether an event is Upcoming
 */
export function isEventUpcoming(ev: NewsEvent, baseTodayTimestamp?: number): boolean {
  if (ev.status === 'live' || ev.status === 'archive') return false;
  const today = baseTodayTimestamp ?? new Date(new Date().setHours(0, 0, 0, 0)).getTime();
  const eventDateMs = new Date(`${parseAnyDateToISO(ev.date)}T00:00:00Z`).getTime();
  return isNaN(eventDateMs) || eventDateMs >= today;
}

/**
 * Retrieves all news events from storage or initial seed
 */
export function getAllNewsEvents(): NewsEvent[] {
  const todayObj = new Date();
  const todayStr = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;

  let rawEvents = INITIAL_NEWS_EVENTS;
  try {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as NewsEvent[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const map = new Map<string, NewsEvent>();
          INITIAL_NEWS_EVENTS.forEach((e) => map.set(e.id, e));
          parsed.forEach((e) => {
            if (e.id !== 'evt-1' && !e.title?.toLowerCase().includes('global ai safety')) {
              map.set(e.id, e);
            }
          });
          map.delete('evt-1');
          rawEvents = Array.from(map.values());
          localStorage.setItem(STORAGE_KEY, JSON.stringify(rawEvents));
        }
      }
    }
  } catch (e) {
    console.warn('Error loading cached news events', e);
  }

  return rawEvents.map((e) => {
    if (e.status === 'live') {
      return { ...e, date: todayStr };
    }
    return e;
  });
}

/**
 * Saves or updates an event in local storage and broadcasts changes
 */
export function saveNewsEvent(event: NewsEvent): NewsEvent[] {
  const existing = getAllNewsEvents();
  const index = existing.findIndex((e) => e.id === event.id);
  let next: NewsEvent[];

  if (index >= 0) {
    next = [...existing];
    next[index] = event;
  } else {
    next = [event, ...existing];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(EVENTS_UPDATED_EVENT, { detail: { event, allEvents: next } }));
  }

  return next;
}

/**
 * Deletes a news event by ID
 */
export function deleteNewsEvent(eventId: string): NewsEvent[] {
  const existing = getAllNewsEvents();
  const next = existing.filter((e) => e.id !== eventId);

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(EVENTS_UPDATED_EVENT, { detail: { deletedId: eventId, allEvents: next } }));
  }

  return next;
}

/**
 * Generates dynamic fallback events for channels that do not yet have explicit events,
 * ensuring every single channel displays dedicated Live, Upcoming, and Archive events.
 */
function generateContextualChannelEvents(channel: Channel): NewsEvent[] {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  
  const upcomingDate = new Date(today.getTime() + 3 * 86400000);
  const upcomingDateStr = `${upcomingDate.getFullYear()}-${String(upcomingDate.getMonth() + 1).padStart(2, '0')}-${String(upcomingDate.getDate()).padStart(2, '0')}`;

  const archiveDate = new Date(today.getTime() - 4 * 86400000);
  const archiveDateStr = `${archiveDate.getFullYear()}-${String(archiveDate.getMonth() + 1).padStart(2, '0')}-${String(archiveDate.getDate()).padStart(2, '0')}`;

  const channelName = channel.name || 'District Broadcast';
  const districtName = channel.locationInfo?.district || channel.name;
  const stateName = channel.locationInfo?.state || 'Telangana';
  const avatar = channel.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

  return [
    {
      id: `evt-${channel.id}-live`,
      title: `${channelName} Live Civic Review & Public Briefing`,
      description: `Real-time regional administrative review, infrastructure progression reports, civic grievance redressal, and weather-telemetry dispatches broadcast live from ${districtName}.`,
      date: todayStr,
      time: '15:00 IST (09:30 UTC)',
      timestamp: today.getTime(),
      region: stateName,
      channelId: channel.id,
      channelName: channelName,
      channelAvatar: avatar,
      location: `${districtName} Collectorate Complex & Media Center`,
      status: 'live',
      posterUrl: channel.bannerUrl || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&auto=format&fit=crop&q=80',
      tags: ['Live', 'Civic Affairs', 'Governance', districtName],
      agenda: [
        '15:00 - District Collector Opening Keynote',
        '15:30 - Roadways, Irrigation & Smart Grid Infrastructure Status',
        '16:15 - Public Citizen Grievances & Live Tele-Q&A',
        '17:00 - Closing Summary & Press Communiqué'
      ],
      isFeatured: true,
    },
    {
      id: `evt-${channel.id}-upcoming`,
      title: `${districtName} Annual Agriculture & Tech Innovation Summit`,
      description: `High-level stakeholder symposium exploring climate-resilient farming, drone-assisted telemetry, micro-irrigation subsidies, and market yard logistics for ${districtName}.`,
      date: upcomingDateStr,
      time: '10:30 IST (05:00 UTC)',
      timestamp: upcomingDate.getTime(),
      region: stateName,
      channelId: channel.id,
      channelName: channelName,
      channelAvatar: avatar,
      location: `${districtName} Central Convention Pavilion & Agri Hub`,
      status: 'upcoming',
      posterUrl: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=800&auto=format&fit=crop&q=80',
      tags: ['Agriculture', 'Tech', 'Sustainability', districtName],
      entryFeeType: 'free',
      agenda: [
        '10:30 - Inauguration & Drone Demonstration',
        '11:45 - Farmer-Scientist Panel on High-Yield Crop Varieties',
        '14:00 - Institutional Credit & Direct Benefit Transfer Workshop',
        '15:30 - Open Forum & Exhibition Walkthrough'
      ],
      isFeatured: true,
    },
    {
      id: `evt-${channel.id}-archive`,
      title: `${districtName} Monsoon Preparedness & Disaster Management Drill`,
      description: `Concluded inter-agency emergency response coordination briefing covering flood telemetry, reservoir storage levels, coastal shelters, and rural medical unit deployments.`,
      date: archiveDateStr,
      time: '11:00 IST (05:30 UTC)',
      timestamp: archiveDate.getTime(),
      region: stateName,
      channelId: channel.id,
      channelName: channelName,
      channelAvatar: avatar,
      location: `${districtName} Emergency Operations Center`,
      status: 'archive',
      replayDuration: '1h 28m',
      posterUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80',
      tags: ['Disaster Management', 'Monsoon', 'Emergency', districtName],
      recapSummary: `District authorities confirmed standard operating procedures for river barrages, positioned 24/7 rescue teams across low-lying mandals, and verified backup satellite telecommunications lines.`,
      keyTakeaways: [
        'All 48 cyclone and storm surge shelters equipped with solar generators and provisions',
        'Automated SMS alert gateway connected to 350,000 local phone subscribers',
        'Health department stockpiled emergency medical kits across all primary health centers'
      ]
    }
  ];
}

export interface ChannelEventsCategorized {
  live: NewsEvent[];
  upcoming: NewsEvent[];
  archive: NewsEvent[];
  all: NewsEvent[];
}

/**
 * Separates and filters events strictly for a specific channel into Live, Upcoming, and Archive
 */
export function getEventsForChannel(channel: Channel, allEvents: NewsEvent[]): ChannelEventsCategorized {
  if (!channel) {
    return { live: [], upcoming: [], archive: [], all: [] };
  }

  const baseToday = new Date(new Date().setHours(0, 0, 0, 0)).getTime();
  const channelCleanName = (channel.name || '').toLowerCase().trim();
  const channelDistrict = (channel.locationInfo?.district || '').toLowerCase().trim();

  // Match events by channelId, channelName, or district
  const matched = allEvents.filter((ev) => {
    if (ev.channelId && ev.channelId === channel.id) return true;
    
    // Check channel name match
    if (ev.channelName && channelCleanName && ev.channelName.toLowerCase().trim() === channelCleanName) return true;
    
    // If it's a home channel, match home/user events
    if (channel.id === 'ch-home' && (ev.channelId === 'ch-home' || ev.channelName?.toLowerCase().includes('home') || ev.channelName?.toLowerCase().includes('user'))) {
      return true;
    }

    // Match district location for district channels
    if (channelDistrict && (
      (ev.location && ev.location.toLowerCase().includes(channelDistrict)) ||
      (ev.region && ev.region.toLowerCase().includes(channelDistrict)) ||
      (ev.tags && ev.tags.some(t => t.toLowerCase() === channelDistrict))
    )) {
      return true;
    }

    return false;
  });

  // If no explicit events found for this channel, provide contextual channel-specific events
  const effectiveEvents = matched.length > 0 ? matched : generateContextualChannelEvents(channel);

  const live: NewsEvent[] = [];
  const upcoming: NewsEvent[] = [];
  const archive: NewsEvent[] = [];

  effectiveEvents.forEach((ev) => {
    if (isEventLive(ev)) {
      live.push(ev);
    } else if (isEventArchive(ev, baseToday)) {
      archive.push(ev);
    } else {
      upcoming.push(ev);
    }
  });

  // Sort upcoming chronologically (closest first)
  upcoming.sort((a, b) => {
    const da = new Date(`${parseAnyDateToISO(a.date)}T00:00:00Z`).getTime();
    const db = new Date(`${parseAnyDateToISO(b.date)}T00:00:00Z`).getTime();
    return da - db;
  });

  // Sort archive reverse-chronologically (most recent past first)
  archive.sort((a, b) => {
    const da = new Date(`${parseAnyDateToISO(a.date)}T00:00:00Z`).getTime();
    const db = new Date(`${parseAnyDateToISO(b.date)}T00:00:00Z`).getTime();
    return db - da;
  });

  return {
    live,
    upcoming,
    archive,
    all: [...live, ...upcoming, ...archive],
  };
}
