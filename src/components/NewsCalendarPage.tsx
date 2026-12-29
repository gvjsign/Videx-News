import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Tag,
  Search,
  Plus,
  Tv,
  Bell,
  BellRing,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Filter,
  CheckCircle2,
  AlertCircle,
  Radio,
  Share2,
  CalendarDays,
  CalendarCheck,
  LayoutGrid,
  Globe2,
  Sparkles,
  Play,
  X,
  Archive,
  Hourglass,
  ListOrdered,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Check,
  History,
  TrendingUp,
  Film,
  Download,
  Upload,
  Phone,
  Mail,
  User,
  Eye,
  Ticket,
} from 'lucide-react';
import { NewsEvent, Video, Channel } from '../types';
import { INITIAL_NEWS_EVENTS } from '../data/newsEventsData';
import { useLocations } from '../hooks/useLocations';
import { EVENTS_UPDATED_EVENT, getAllNewsEvents } from '../utils/eventsManager';


const TIME_OPTIONS: string[] = [];
for (let i = 0; i < 24; i++) {
  const hr = i.toString().padStart(2, '0');
  TIME_OPTIONS.push(`${hr}:00 IST`);
  TIME_OPTIONS.push(`${hr}:30 IST`);
}

function parseAnyDateToISO(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  // Try parsing natural strings like "10 Jan 2026" or "January 10, 2026"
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

function formatNewsDate(dateStr: string): string {
  if (!dateStr) return '';
  const iso = parseAnyDateToISO(dateStr);
  const parts = iso.split('-');
  if (parts.length === 3) {
    const [year, monthStr, dayStr] = parts;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthIndex = parseInt(monthStr, 10) - 1;
    const monthName = months[monthIndex] || monthStr;
    const day = parseInt(dayStr, 10).toString();
    return `${day} ${monthName} ${year}`;
  }
  return dateStr;
}

function formatEventTimeWithLocal(timeStr: string, dateStr: string): string {
  if (!timeStr) return '';
  const match = timeStr.match(/(\d{2}):(\d{2})\s*UTC/i);
  if (match && dateStr) {
    const [_, hours, minutes] = match;
    try {
      const utcDate = new Date(`${dateStr}T${hours}:${minutes}:00Z`);
      if (!isNaN(utcDate.getTime())) {
        const istTimeStr = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(utcDate);
        if (!timeStr.includes('IST') && !timeStr.includes('India')) {
          return `${timeStr} (${istTimeStr} IST)`;
        }
      }
    } catch (e) {
      // fallback
    }
  }
  return timeStr;
}

function getTagColorClass(tag: string): string {
  const lower = tag.toLowerCase();
  if (lower.includes('politic') || lower.includes('policy') || lower.includes('gov') || lower.includes('election')) {
    return 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300 dark:border-blue-800';
  }
  if (lower.includes('sport') || lower.includes('olympic') || lower.includes('match') || lower.includes('game')) {
    return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800';
  }
  if (lower.includes('global') || lower.includes('international') || lower.includes('diplomac') || lower.includes('un')) {
    return 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-300 dark:border-purple-800';
  }
  if (lower.includes('tech') || lower.includes('ai') || lower.includes('cyber') || lower.includes('digital') || lower.includes('data')) {
    return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-800';
  }
  if (lower.includes('econom') || lower.includes('market') || lower.includes('finance') || lower.includes('trade')) {
    return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800';
  }
  if (lower.includes('climate') || lower.includes('environ') || lower.includes('energy') || lower.includes('green')) {
    return 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300 border border-green-300 dark:border-green-800';
  }
  return 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700';
}

interface NewsCalendarPageProps {
  onSelectVideo?: (video: Video) => void;
  videos?: Video[];
  channels?: Channel[];
  onSelectChannel?: (channelId: string) => void;
  onNavigate?: (section: string) => void;
  onOpenJoinChannel?: (channel: Channel) => void;
}

export const NewsCalendarPage: React.FC<NewsCalendarPageProps> = ({
  onSelectVideo,
  videos = [],
  channels = [],
  onSelectChannel,
  onNavigate,
}) => {
  // Persistence for user-added events & reminders
  const [events, setEvents] = useState<NewsEvent[]>(() => {
    const todayObj = new Date();
    const todayStr = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}-${String(todayObj.getDate()).padStart(2, '0')}`;

    let rawEvents = INITIAL_NEWS_EVENTS;
    try {
      const saved = localStorage.getItem('videx_news_events');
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
          // Update cached storage cleanly without the removed event
          localStorage.setItem('videx_news_events', JSON.stringify(rawEvents));
        }
      }
    } catch (e) {
      console.warn('Error loading cached news events', e);
    }

    return rawEvents
      .filter((e) => e.id !== 'evt-1' && !e.title?.toLowerCase().includes('global ai safety'))
      .map((e) => (e.status === 'live' ? { ...e, date: todayStr } : e));
  });

  useEffect(() => {
    const handleEventsUpdate = () => {
      setEvents(getAllNewsEvents().filter((e) => e.id !== 'evt-1' && !e.title?.toLowerCase().includes('global ai safety')));
    };
    window.addEventListener(EVENTS_UPDATED_EVENT, handleEventsUpdate);
    return () => window.removeEventListener(EVENTS_UPDATED_EVENT, handleEventsUpdate);
  }, []);

  const [reminders, setReminders] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('videx_event_reminders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [reminderMeta, setReminderMeta] = useState<Record<string, { offsetMinutes: number }>>(() => {
    try {
      const saved = localStorage.getItem('videx_event_reminders_meta');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [reminderModalEvent, setReminderModalEvent] = useState<NewsEvent | null>(null);
  const [selectedReminderOffset, setSelectedReminderOffset] = useState<number>(15);


  const [watchLaterEventIds, setWatchLaterEventIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('videx_news_watch_later');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleToggleWatchLaterEvent = (ev: NewsEvent, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setWatchLaterEventIds((prev) => {
      const exists = prev.includes(ev.id);
      const next = exists ? prev.filter(id => id !== ev.id) : [...prev, ev.id];
      localStorage.setItem('videx_news_watch_later', JSON.stringify(next));
      if (exists) {
        showToast(`Removed "${ev.title}" from Watch Later.`);
      } else {
        showToast(`Added "${ev.title}" to Watch Later!`);
      }
      return next;
    });
  };

  const [hoveredEvent, setHoveredEvent] = useState<NewsEvent | null>(null);
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number } | null>(null);
  const hoverTimeoutRef = useRef<number | null>(null);

  const handleMouseEnterEvent = (ev: NewsEvent, e: React.MouseEvent) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setPopoverPos({
      top: rect.bottom + window.scrollY + 6,
      left: Math.min(rect.left + window.scrollX, window.innerWidth - 340),
    });
    setHoveredEvent(ev);
  };

  const handleMouseLeaveEvent = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = window.setTimeout(() => {
      setHoveredEvent(null);
    }, 250);
  };

  const handleExportIcs = () => {
    if (filteredEvents.length === 0) {
      showToast('No events in current view to export.');
      return;
    }

    const escapeIcsText = (str: string) => {
      if (!str) return '';
      return str.replace(/[\n\r]/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
    };

    let icsContent = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Videx News//News Calendar//EN\nCALSCALE:GREGORIAN\nMETHOD:PUBLISH\n';
    
    filteredEvents.forEach((ev) => {
      const cleanDate = ev.date ? ev.date.replace(/-/g, '') : '20260830';
      const dtstart = `${cleanDate}T120000Z`;
      const dtend = `${cleanDate}T140000Z`;
      const uid = `${ev.id}@videxnews.app`;
      const summary = escapeIcsText(ev.title);
      const description = escapeIcsText(`${ev.description}\n\nBroadcaster: ${ev.channelName}\nStatus: ${ev.status}`);
      const location = escapeIcsText(ev.location || 'Videx News Live Stream');

      icsContent += 'BEGIN:VEVENT\n';
      icsContent += `UID:${uid}\n`;
      icsContent += `DTSTAMP:${cleanDate}T000000Z\n`;
      icsContent += `DTSTART:${dtstart}\n`;
      icsContent += `DTEND:${dtend}\n`;
      icsContent += `SUMMARY:${summary}\n`;
      icsContent += `DESCRIPTION:${description}\n`;
      icsContent += `LOCATION:${location}\n`;
      icsContent += 'END:VEVENT\n';
    });

    icsContent += 'END:VCALENDAR';

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `news-calendar-${viewMode}-${new Date().toISOString().slice(0, 10)}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`📅 Successfully exported ${filteredEvents.length} events as .ics file!`);
  };

  const handleOpenReminderModal = (ev: NewsEvent, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setReminderModalEvent(ev);
    const existing = reminderMeta[ev.id];
    setSelectedReminderOffset(existing ? existing.offsetMinutes : 15);
  };

  const handleSaveReminderOffset = () => {
    if (!reminderModalEvent) return;
    const evId = reminderModalEvent.id;

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    setReminders((prev) => {
      const next = prev.includes(evId) ? prev : [...prev, evId];
      localStorage.setItem('videx_event_reminders', JSON.stringify(next));
      return next;
    });

    setReminderMeta((prev) => {
      const next = { ...prev, [evId]: { offsetMinutes: selectedReminderOffset } };
      localStorage.setItem('videx_event_reminders_meta', JSON.stringify(next));
      return next;
    });

    const offsetDesc = selectedReminderOffset === 0 ? 'at event start time' : `${selectedReminderOffset} minutes before event`;
    showToast(`🔔 Reminder set for "${reminderModalEvent.title}" (${offsetDesc}).`);
    setReminderModalEvent(null);
  };

  const handleRemoveReminder = (evId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setReminders((prev) => {
      const next = prev.filter(id => id !== evId);
      localStorage.setItem('videx_event_reminders', JSON.stringify(next));
      return next;
    });
    setReminderMeta((prev) => {
      const next = { ...prev };
      delete next[evId];
      localStorage.setItem('videx_event_reminders_meta', JSON.stringify(next));
      return next;
    });
    showToast('Reminder removed.');
    setReminderModalEvent(null);
  };

  // Active View Tab: calendar | upcoming | archive | live | timeline
  const [viewMode, setViewMode] = useState<'calendar' | 'upcoming' | 'archive' | 'live' | 'timeline'>('calendar');

  // Calendar Navigation State
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

  // Locations hook
  const { countryCode, locations: activeLocations } = useLocations();

  const sortedLocations = useMemo(() => {
    return [...activeLocations].sort((a, b) => a.state.localeCompare(b.state, undefined, { sensitivity: 'base' }));
  }, [activeLocations]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');

  const filterCurrentStateObj = useMemo(() => sortedLocations.find(s => s.state === selectedState), [sortedLocations, selectedState]);
  const filterCurrentDistricts = useMemo(() => {
    return filterCurrentStateObj
      ? [...filterCurrentStateObj.districts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
      : [];
  }, [filterCurrentStateObj]);

  const handleFilterStateChange = (stateName: string) => {
    setSelectedState(stateName);
    setSelectedDistrict('all');
  };

  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'upcoming'>('all');
  const [upcomingTimeWindow, setUpcomingTimeWindow] = useState<'all' | '7days' | '30days'>('all');
  const [archiveYearFilter, setArchiveYearFilter] = useState<'all' | '2026' | '2025'>('all');

  // Expanded Agenda/Takeaways state
  const [expandedAgendas, setExpandedAgendas] = useState<Record<string, boolean>>({});
  const [expandedTakeaways, setExpandedTakeaways] = useState<Record<string, boolean>>({});

  // New Event Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDateDetailsModalOpen, setIsDateDetailsModalOpen] = useState(false);
  const [previewEvent, setPreviewEvent] = useState<NewsEvent | null>(null);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventPosterUrl, setNewEventPosterUrl] = useState('');
  const todayDateString = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;

  const [newEventDate, setNewEventDate] = useState(todayDateString);
  const [newEventTime, setNewEventTime] = useState('15:30 IST');
  const [newEventEndDate, setNewEventEndDate] = useState('');
  const [newEventEndTime, setNewEventEndTime] = useState('');
  const [newEventRegion, setNewEventRegion] = useState('Global');

  const [newEventState, setNewEventState] = useState<string>(sortedLocations[0]?.state || '');
  const currentStateObj = useMemo(() => sortedLocations.find(s => s.state === newEventState) || sortedLocations[0], [sortedLocations, newEventState]);
  const currentDistricts = useMemo(() => {
    return currentStateObj?.districts
      ? [...currentStateObj.districts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
      : [];
  }, [currentStateObj]);

  const [newEventDistrict, setNewEventDistrict] = useState<string>(currentDistricts[0]?.name || '');
  const currentDistrictObj = useMemo(() => currentDistricts.find(d => d.name === newEventDistrict) || currentDistricts[0], [currentDistricts, newEventDistrict]);
  const currentCities = useMemo(() => {
    return currentDistrictObj?.cities
      ? [...currentDistrictObj.cities].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
      : [];
  }, [currentDistrictObj]);

  const [newEventCity, setNewEventCity] = useState<string>(currentCities[0] || '');

  const handleNewEventStateChange = (stateName: string) => {
    setNewEventState(stateName);
    const foundState = sortedLocations.find(s => s.state === stateName) || sortedLocations[0];
    const sortedDists = foundState?.districts ? [...foundState.districts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })) : [];
    const firstDist = sortedDists[0];
    setNewEventDistrict(firstDist?.name || '');
    const sortedCities = firstDist?.cities ? [...firstDist.cities].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })) : [];
    setNewEventCity(sortedCities[0] || '');
  };

  const handleNewEventDistrictChange = (distName: string) => {
    setNewEventDistrict(distName);
    const foundDist = currentDistricts.find(d => d.name === distName) || currentDistricts[0];
    const sortedCities = foundDist?.cities ? [...foundDist.cities].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })) : [];
    setNewEventCity(sortedCities[0] || '');
  };

  const [newEventLocation, setNewEventLocation] = useState('');
  const [newEventLat, setNewEventLat] = useState<string>('37.7749');
  const [newEventLng, setNewEventLng] = useState<string>('-122.4194');

  const handleInsertGeolocation = () => {
    // Generate regional coordinates from selected State/District/City without triggering browser location access prompts
    const cityCoords: Record<string, [number, number]> = {
      'Bhimavaram': [16.5449, 81.5212],
      'Vijayawada': [16.5062, 80.6480],
      'Visakhapatnam': [17.6868, 83.2185],
      'Guntur': [16.3067, 80.4365],
      'Hyderabad': [17.3850, 78.4867],
      'Tirupati': [13.6288, 79.4192],
      'Kurnool': [15.8281, 78.0373],
      'Rajahmundry': [17.0005, 81.8040],
      'Kakinada': [16.9891, 82.2475],
    };
    
    const targetCity = newEventCity || newEventDistrict;
    const coords = cityCoords[targetCity] || [16.5449 + (Math.random() * 0.1 - 0.05), 81.5212 + (Math.random() * 0.1 - 0.05)];
    const lat = coords[0].toFixed(4);
    const lng = coords[1].toFixed(4);
    
    setNewEventLat(lat);
    setNewEventLng(lng);
    setNewEventLocation(`${targetCity || 'Local District'} (${lat}, ${lng})`);
    showToast(`📍 Event coordinates for ${targetCity || 'Region'} inserted successfully!`);
  };
  const [newEventChannel, setNewEventChannel] = useState(channels[0]?.name || 'Videx Global Newsroom');
  const [newEventUserImage, setNewEventUserImage] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80');
  const [newEventContactName, setNewEventContactName] = useState('');
  const [newEventContactDesignation, setNewEventContactDesignation] = useState('');
  const [newEventContactOrganization, setNewEventContactOrganization] = useState('');
  const [newEventContactNumber, setNewEventContactNumber] = useState('');
  const [newEventContactEmail, setNewEventContactEmail] = useState('');
  const [newEventEntryFeeType, setNewEventEntryFeeType] = useState<'free' | 'paid'>('free');
  const [newEventEntryFeeAmount, setNewEventEntryFeeAmount] = useState('');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventRecap, setNewEventRecap] = useState('');

  // Toast message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const allUniqueTags = useMemo(() => {
    const set = new Set<string>();
    events.forEach(ev => {
      if (ev.tags) ev.tags.forEach(t => set.add(t));
      if (ev.category) set.add(ev.category);
    });
    const defaults = ['Politics', 'Sports', 'Global', 'Tech & AI', 'Economy', 'Climate', 'Space', 'Energy', 'Diplomacy', 'Quantum', 'Health'];
    defaults.forEach(d => set.add(d));
    return Array.from(set).slice(0, 20);
  }, [events]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync to local storage
  const handleToggleReminder = (eventId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setReminders((prev) => {
      const exists = prev.includes(eventId);
      const next = exists ? prev.filter((id) => id !== eventId) : [...prev, eventId];
      localStorage.setItem('videx_event_reminders', JSON.stringify(next));
      if (!exists) {
        showToast('🔔 Reminder set! You will be notified when coverage begins.');
      } else {
        showToast('Reminder removed.');
      }
      return next;
    });
  };

  const toggleAgenda = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpandedAgendas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTakeaway = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setExpandedTakeaways((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleShareEvent = (event: NewsEvent, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin} - Videx News Event: ${event.title} (${formatNewsDate(event.date)} at ${event.time})`);
      showToast(`📋 Link for "${event.title}" copied to clipboard!`);
    } else {
      showToast(`Event: ${event.title} (${formatNewsDate(event.date)})`);
    }
  };

  const handlePreviewClick = () => {
    if (!newEventTitle.trim() || !newEventDate) {
      showToast("Title and Start Date are required to preview.");
      return;
    }

    const isoDate = parseAnyDateToISO(newEventDate);
    
    if (isoDate < todayDateString) {
      showToast("Start date cannot be in the past");
      return;
    }

    const isoEndDate = newEventEndDate.trim() ? parseAnyDateToISO(newEventEndDate) : undefined;
    
    if (isoEndDate && new Date(isoDate) > new Date(isoEndDate)) {
      showToast("End date cannot be earlier than start date");
      return;
    }

    const locationString = `${newEventCity}, ${newEventDistrict}, ${newEventState}`;
    
    const preview: NewsEvent = {
      id: `evt-preview`,
      title: newEventTitle.trim() || 'Preview Title',
      description: newEventDesc.trim() || 'Scheduled live broadcast and real-time coverage by accredited correspondents.',
      date: isoDate || newEventDate,
      time: newEventTime.trim() || '12:00 UTC',
      endDate: isoEndDate || (newEventEndDate.trim() ? newEventEndDate : undefined),
      endTime: newEventEndTime.trim() || undefined,
      timestamp: new Date(`${isoDate || newEventDate}T12:00:00Z`).getTime() || Date.now(),
      region: newEventState,
      channelName: newEventChannel,
      channelAvatar: newEventUserImage.trim() || undefined,
      contactName: newEventContactName.trim() || undefined,
      contactDesignation: newEventContactDesignation.trim() || undefined,
      contactOrganization: newEventContactOrganization.trim() || undefined,
      contactNumber: newEventContactNumber.trim() || undefined,
      contactEmail: newEventContactEmail.trim() || undefined,
      entryFeeType: newEventEntryFeeType,
      entryFeeAmount: newEventEntryFeeType === 'paid' ? newEventEntryFeeAmount.trim() || undefined : undefined,
      location: newEventLocation.trim() ? `${newEventLocation.trim()} (${locationString})` : locationString,
      latitude: newEventLat ? parseFloat(newEventLat) : undefined,
      longitude: newEventLng ? parseFloat(newEventLng) : undefined,
      status: 'upcoming',
      tags: ['News', 'Press Briefing'],
      recapSummary: newEventRecap.trim() || undefined,
      posterUrl: newEventPosterUrl.trim() || undefined,
    };
    
    setPreviewEvent(preview);
  };

  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim() || !newEventDate) return;

    const isoDate = parseAnyDateToISO(newEventDate);
    
    if (isoDate < todayDateString) {
      showToast("Start date cannot be in the past");
      return;
    }

    const isoEndDate = newEventEndDate.trim() ? parseAnyDateToISO(newEventEndDate) : undefined;
    
    if (isoEndDate && new Date(isoDate) > new Date(isoEndDate)) {
      showToast("End date cannot be earlier than start date");
      return;
    }

    const locationString = `${newEventCity}, ${newEventDistrict}, ${newEventState}`;
    const created: NewsEvent = {
      id: `evt-${Date.now()}`,
      title: newEventTitle.trim(),
      description: newEventDesc.trim() || 'Scheduled live broadcast and real-time coverage by accredited correspondents.',
      date: isoDate || newEventDate,
      time: newEventTime.trim() || '12:00 UTC',
      endDate: isoEndDate || (newEventEndDate.trim() ? newEventEndDate : undefined),
      endTime: newEventEndTime.trim() || undefined,
      timestamp: new Date(`${isoDate || newEventDate}T12:00:00Z`).getTime() || Date.now(),
      region: newEventState,
      channelName: newEventChannel,
      channelAvatar: newEventUserImage.trim() || undefined,
      contactName: newEventContactName.trim() || undefined,
      contactDesignation: newEventContactDesignation.trim() || undefined,
      contactOrganization: newEventContactOrganization.trim() || undefined,
      contactNumber: newEventContactNumber.trim() || undefined,
      contactEmail: newEventContactEmail.trim() || undefined,
      entryFeeType: newEventEntryFeeType,
      entryFeeAmount: newEventEntryFeeType === 'paid' ? newEventEntryFeeAmount.trim() || undefined : undefined,
      location: newEventLocation.trim() ? `${newEventLocation.trim()} (${locationString})` : locationString,
      latitude: newEventLat ? parseFloat(newEventLat) : undefined,
      longitude: newEventLng ? parseFloat(newEventLng) : undefined,
      status: 'upcoming',
      tags: ['News', 'Press Briefing'],
      recapSummary: newEventRecap.trim() || undefined,
      posterUrl: newEventPosterUrl.trim() || undefined,
    };

    const updated = [created, ...events];
    setEvents(updated);
    localStorage.setItem('videx_news_events', JSON.stringify(updated));
    setSelectedDateStr(isoDate || newEventDate);
    setIsAddModalOpen(false);
    showToast(`✅ Event "${created.title}" added to News Calendar.`);

    // Reset form
    setNewEventTitle('');
    setNewEventPosterUrl('');
    setNewEventDesc('');
    setNewEventLocation('');
    setNewEventRecap('');
    setNewEventContactName('');
    setNewEventContactDesignation('');
    setNewEventContactOrganization('');
    setNewEventContactNumber('');
    setNewEventContactEmail('');
    setNewEventEntryFeeType('free');
    setNewEventEntryFeeAmount('');
    setNewEventEndDate('');
    setNewEventEndTime('');
  };

  // Google Calendar URL Generator
  const generateGoogleCalendarUrl = (event: NewsEvent) => {
    const cleanDate = event.date.replace(/-/g, '');
    const startTime = `${cleanDate}T120000Z`;
    const endTime = `${cleanDate}T140000Z`;
    const details = encodeURIComponent(`${event.description}\n\nBroadcaster: ${event.channelName}\nLocation: ${event.location || 'Videx News Live Stream'}`);
    const location = encodeURIComponent(event.location || 'Videx News Online Stream');
    const text = encodeURIComponent(`[Videx News] ${event.title}`);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${startTime}/${endTime}&details=${details}&location=${location}`;
  };

  // Calendar Math
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const baseToday = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  }, []);

  // Update date daily at midnight or when component active
  useEffect(() => {
    let lastDateStr = `${new Date().getFullYear()}-${new Date().getMonth()}-${new Date().getDate()}`;
    const timer = setInterval(() => {
      const now = new Date();
      const currentDateStr = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
      if (currentDateStr !== lastDateStr) {
        lastDateStr = currentDateStr;
        setCurrentDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
      }
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const [monthDirection, setMonthDirection] = useState<-1 | 1 | 0>(0);

  const prevMonth = () => {
    setMonthDirection(-1);
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setMonthDirection(1);
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    const today = new Date();
    setMonthDirection(0);
    setCurrentDate(today);
    setSelectedDateStr(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`);
  };

  // Regions list
  const regions = ['All', 'Global', 'North America / USA', 'Asia / Taiwan', 'Asia / Japan', 'North America', 'Europe', 'Global Markets'];

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchSearch =
        searchQuery === '' ||
        ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ev.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ev.channelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (ev.location && ev.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
        ev.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchState =
        selectedState === 'all' ||
        ev.region.toLowerCase().includes(selectedState.toLowerCase()) ||
        (ev.location && ev.location.toLowerCase().includes(selectedState.toLowerCase()));

      const matchDistrict =
        selectedDistrict === 'all' ||
        ev.region.toLowerCase().includes(selectedDistrict.toLowerCase()) ||
        (ev.location && ev.location.toLowerCase().includes(selectedDistrict.toLowerCase())) ||
        ev.channelName.toLowerCase().includes(selectedDistrict.toLowerCase());
      
      let matchStatus = true;
      if (viewMode === 'live') {
        matchStatus = ev.status === 'live';
      } else if (viewMode === 'upcoming') {
        matchStatus = ev.status === 'upcoming' || ev.status === 'live';
      } else if (viewMode === 'archive') {
        matchStatus = new Date(`${ev.date}T00:00:00Z`).getTime() < baseToday;
      } else if (statusFilter !== 'all') {
        matchStatus = ev.status === statusFilter;
      }

      // Time window filtering for upcoming
      let matchWindow = true;
      if (viewMode === 'upcoming' && upcomingTimeWindow !== 'all') {
        const evTime = new Date(`${ev.date}T00:00:00Z`).getTime();
        const diffDays = (evTime - baseToday) / (1000 * 60 * 60 * 24);
        if (upcomingTimeWindow === '7days') {
          matchWindow = diffDays >= 0 && diffDays <= 7;
        } else if (upcomingTimeWindow === '30days') {
          matchWindow = diffDays >= 0 && diffDays <= 30;
        }
      }

      // Year filter for archive
      let matchYear = true;
      if (viewMode === 'archive' && archiveYearFilter !== 'all') {
        matchYear = ev.date.startsWith(archiveYearFilter);
      }

      return matchSearch && matchState && matchDistrict && matchStatus && matchWindow && matchYear;
    });
  }, [events, searchQuery, selectedState, selectedDistrict, statusFilter, viewMode, upcomingTimeWindow, archiveYearFilter, baseToday]);

  // Specific lists
  const upcomingEvents = useMemo(() => {
    return filteredEvents
      .filter((e) => e.status === 'upcoming' || e.status === 'live')
      .sort((a, b) => new Date(`${a.date}T00:00:00Z`).getTime() - new Date(`${b.date}T00:00:00Z`).getTime());
  }, [filteredEvents]);

  const archiveEvents = useMemo(() => {
    return filteredEvents
      .filter((e) => new Date(`${e.date}T00:00:00Z`).getTime() < baseToday)
      .sort((a, b) => new Date(`${b.date}T00:00:00Z`).getTime() - new Date(`${a.date}T00:00:00Z`).getTime());
  }, [filteredEvents, baseToday]);

  // Selected date's events
  const selectedDateEvents = useMemo(() => {
    return filteredEvents.filter((ev) => ev.date === selectedDateStr);
  }, [filteredEvents, selectedDateStr]);

  // Map dates to events count
  const eventsByDate = useMemo(() => {
    const map: Record<string, NewsEvent[]> = {};
    events.forEach((e) => {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    });
    return map;
  }, [events]);

  // Helper for countdown relative format
  const getRelativeCountdown = (dateStr: string, status: string) => {
    if (status === 'live') return '🔴 Live Now';
    const target = new Date(`${dateStr}T00:00:00Z`).getTime();
    const diffDays = Math.round((target - baseToday) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays > 1 && diffDays <= 7) return `In ${diffDays} days`;
    if (diffDays > 7 && diffDays <= 14) return 'Next week';
    if (diffDays > 14 && diffDays <= 30) return `In ${Math.ceil(diffDays / 7)} weeks`;
    if (diffDays > 30) return `In ${Math.ceil(diffDays / 30)} month${diffDays > 60 ? 's' : ''}`;
    if (diffDays < 0) return `${Math.abs(diffDays)} days ago`;
    return dateStr;
  };

  const handlePlayRelatedVideo = (event: NewsEvent) => {
    if (!onSelectVideo) return;
    if (event.videoId) {
      const found = videos.find((v) => v.id === event.videoId);
      if (found) {
        onSelectVideo(found);
        return;
      }
    }
    if (videos.length > 0) {
      onSelectVideo(videos[0]);
    }
  };

  return (
    <div className="w-full max-w-[980px] mx-auto px-4 sm:px-6 py-5 space-y-5 animate-in fade-in duration-300">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-3 rounded-xl shadow-2xl border border-zinc-700 dark:border-zinc-200 flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <Sparkles className="w-4 h-4 text-red-500 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-zinc-400 hover:text-white dark:hover:text-zinc-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Hero Header & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            {onNavigate && (
              <button
                onClick={() => onNavigate('home')}
                className="p-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-2xl text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-all mr-2"
                title="Go back"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            <div className="p-2.5 bg-red-600 rounded-2xl text-white shadow-md shadow-red-600/20">
              <CalendarDays className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                  News Calendar
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center gap-1">
                  <Radio className="w-3 h-3 animate-pulse" />
                  Live Radar & Archive
                </span>
              </div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Track summits, briefings, launches, and event replays.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 w-full sm:w-auto items-start sm:items-end">
          {/* First Line: Calendar, Upcoming events, Archive */}
          <div className="bg-zinc-100 dark:bg-zinc-800/90 p-1 rounded-2xl flex items-center text-xs font-bold border border-zinc-200 dark:border-zinc-700 overflow-x-auto max-w-full">
            <button
              onClick={() => { setViewMode('calendar'); setStatusFilter('all'); }}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                viewMode === 'calendar'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Calendar</span>
            </button>

            <button
              onClick={() => { setViewMode('upcoming'); setStatusFilter('upcoming'); }}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                viewMode === 'upcoming'
                  ? 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Hourglass className="w-3.5 h-3.5" />
              <span>Upcoming events</span>
              <span className="px-1.5 py-0.2 bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 rounded-full text-xs">
                {events.filter((e) => e.status === 'upcoming' || e.status === 'live').length}
              </span>
            </button>

            <button
              onClick={() => { setViewMode('archive'); }}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                viewMode === 'archive'
                  ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archive</span>
              <span className="px-1.5 py-0.2 bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-full text-xs">
                {archiveEvents.length}
              </span>
            </button>
          </div>

          {/* Second Line: Live Radar, Timeline, Festivals Calendar, Export .ics, and Schedule / Add Event */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="bg-zinc-100 dark:bg-zinc-800/90 p-1 rounded-2xl flex items-center text-xs font-bold border border-zinc-200 dark:border-zinc-700 overflow-x-auto max-w-full">
              <button
                onClick={() => { setViewMode('live'); setStatusFilter('live'); }}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  viewMode === 'live'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                <span>Live Radar</span>
              </button>

              <button
                onClick={() => { setViewMode('timeline'); setStatusFilter('all'); }}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  viewMode === 'timeline'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <ListOrdered className="w-3.5 h-3.5" />
                <span>Timeline</span>
              </button>
            </div>



            {/* Export ICS Button */}
            <button
              onClick={handleExportIcs}
              title="Export current view of events as .ics calendar file"
              className="flex items-center gap-1.5 px-3 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold rounded-xl border border-zinc-200 dark:border-zinc-700 transition-all active:scale-95 whitespace-nowrap shadow-2xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-red-500" />
              <span>Export .ics</span>
            </button>

            {/* Schedule Event Button */}
            <button
              onClick={() => setIsAddModalOpen(true)}
              id="schedule-news-event-btn"
              className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md shadow-red-600/20 transition-all active:scale-95 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Schedule / Add Event</span>
            </button>
          </div>
        </div>
      </div>

      {/* Archive Header Banner when in Archive view */}
      {viewMode === 'archive' && (
        <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-zinc-900 via-indigo-950/70 to-zinc-900 text-white border border-indigo-900/40 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-indigo-600 rounded-xl text-white">
                <Archive className="w-5 h-5" />
              </span>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Event Archives & Post-Briefing Replays
              </h2>
            </div>
            <p className="text-sm text-zinc-300 max-w-2xl">
              Access past global summits, official press debriefs, keynote replays, and executive outcome summaries with direct video timestamps.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/10 text-center">
              <div className="text-xl font-black text-indigo-300">{archiveEvents.length}</div>
              <div className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Archived Events</div>
            </div>
            <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/10 text-center">
              <div className="text-xl font-black text-emerald-300">100%</div>
              <div className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Replays Verified</div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Bar: Search, Category, Region, Time Window */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search news events, keynotes, summits..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-sm border-transparent focus:border-red-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none transition-all text-zinc-900 dark:text-white"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* State Dropdown */}
          <div className="md:col-span-4">
            <select
              value={selectedState}
              onChange={(e) => handleFilterStateChange(e.target.value)}
              aria-label="Filter events by state"
              className="w-full px-3.5 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-sm border-transparent text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="all">All States</option>
              {activeLocations.map((loc) => (
                <option key={loc.state} value={loc.state}>
                  State: {loc.state}
                </option>
              ))}
            </select>
          </div>

          {/* District Dropdown */}
          <div className="md:col-span-4">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              disabled={selectedState === 'all'}
              aria-label="Filter events by district"
              className="w-full px-3.5 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-sm border-transparent text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer disabled:opacity-50"
            >
              <option value="all">
                {selectedState === 'all' ? 'Select State First' : `All Districts in ${selectedState}`}
              </option>
              {filterCurrentDistricts.map((dist) => (
                <option key={dist.name} value={dist.name}>
                  District: {dist.name}
                </option>
              ))}
            </select>
          </div>

          {/* Specific View Controls */}
          {viewMode === 'upcoming' && (
            <div className="md:col-span-5 flex items-center gap-1.5">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 shrink-0">Timeframe:</span>
              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl w-full">
                <button
                  onClick={() => setUpcomingTimeWindow('all')}
                  className={`flex-1 py-1 text-sm font-bold rounded-lg transition-all ${
                    upcomingTimeWindow === 'all'
                      ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  All Future
                </button>
                <button
                  onClick={() => setUpcomingTimeWindow('7days')}
                  className={`flex-1 py-1 text-sm font-bold rounded-lg transition-all ${
                    upcomingTimeWindow === '7days'
                      ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  Next 7 Days
                </button>
                <button
                  onClick={() => setUpcomingTimeWindow('30days')}
                  className={`flex-1 py-1 text-sm font-bold rounded-lg transition-all ${
                    upcomingTimeWindow === '30days'
                      ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  Next 30 Days
                </button>
              </div>
            </div>
          )}

          {viewMode === 'archive' && (
            <div className="md:col-span-5 flex items-center gap-1.5">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 shrink-0">Year:</span>
              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl w-full">
                <button
                  onClick={() => setArchiveYearFilter('all')}
                  className={`flex-1 py-1 text-sm font-bold rounded-lg transition-all ${
                    archiveYearFilter === 'all'
                      ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  All Years
                </button>
                <button
                  onClick={() => setArchiveYearFilter('2026')}
                  className={`flex-1 py-1 text-sm font-bold rounded-lg transition-all ${
                    archiveYearFilter === '2026'
                      ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  2026 (Recent)
                </button>
                <button
                  onClick={() => setArchiveYearFilter('2025')}
                  className={`flex-1 py-1 text-sm font-bold rounded-lg transition-all ${
                    archiveYearFilter === '2025'
                      ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  2025
                </button>
              </div>
            </div>
          )}

          {viewMode !== 'upcoming' && viewMode !== 'archive' && (
            <div className="md:col-span-5 flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 shrink-0">Status:</span>
              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl w-full overflow-x-auto">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`flex-1 py-1 text-sm font-bold rounded-lg transition-all whitespace-nowrap ${
                    statusFilter === 'all'
                      ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  Archive
                </button>
                <button
                  onClick={() => setStatusFilter('live')}
                  className={`flex-1 py-1 text-sm font-bold rounded-lg transition-all whitespace-nowrap ${
                    statusFilter === 'live'
                      ? 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  Live
                </button>
                <button
                  onClick={() => setStatusFilter('upcoming')}
                  className={`flex-1 py-1 text-sm font-bold rounded-lg transition-all whitespace-nowrap ${
                    statusFilter === 'upcoming'
                      ? 'bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  Upcoming
                </button>

              </div>
            </div>
          )}
        </div>



      </div>

      {/* =========================================================================
          VIEW 1: UPCOMING EVENTS (DEDICATED VIEW)
         ========================================================================= */}
      {viewMode === 'upcoming' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hourglass className="w-5 h-5 text-red-600" />
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                Upcoming Briefings & Scheduled Events ({upcomingEvents.length})
              </h2>
            </div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Synced with international newsroom schedules
            </span>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8">
              <CalendarIcon className="w-12 h-12 text-zinc-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">No upcoming events found</h3>
              <p className="text-sm text-zinc-500 mt-1 max-w-md mx-auto">
                No events match your current filter criteria. Try adjusting the timeframe, topic category, or search keywords.
              </p>
              <button
                onClick={() => {
                  setSelectedState('all');
                  setSelectedDistrict('all');
                  setSearchQuery('');
                  setUpcomingTimeWindow('all');
                }}
                className="mt-4 px-4 py-2 bg-red-600 text-white text-sm font-bold rounded-xl"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4">
              {upcomingEvents.map((ev) => {
                const countdown = getRelativeCountdown(ev.date, ev.status);
                const isReminder = reminders.includes(ev.id);
                const isAgendaOpen = !!expandedAgendas[ev.id];

                return (
                  <div
                    key={ev.id}
                    className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group space-y-4"
                  >
                    <div className="space-y-3">
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                            ev.status === 'live'
                              ? (ev.date === todayDateString ? 'bg-red-600 text-white animate-pulse' : 'bg-red-600 text-white')
                              : 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/50'
                          }`}>
                            <Clock className="w-3.5 h-3.5" />
                            {countdown}
                          </span>
                          <span className="text-xs text-zinc-400 flex items-center gap-1">
                            <Globe2 className="w-3 h-3" />
                            {ev.region}
                          </span>
                        </div>

                        <span className="text-xs font-bold text-zinc-900 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-lg">
                          {formatNewsDate(ev.date)}
                        </span>
                      </div>

                      {/* Color-coded Category/Tags */}
                      {ev.tags && ev.tags.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {ev.tags.map((tag) => (
                            <span key={tag} className={`px-2 py-0.5 rounded-md text-xs font-bold ${getTagColorClass(tag)}`}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {ev.posterUrl && (
                        <div className="w-full aspect-video rounded-xl overflow-hidden mb-3 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800">
                          <img src={ev.posterUrl} alt={ev.title} className="w-full h-full object-cover" />
                        </div>
                      )}

                      {/* Event Title */}
                      <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white group-hover:text-red-600 transition-colors leading-snug">
                        {ev.title}
                      </h3>

                      {/* Description */}
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                        {ev.description}
                      </p>

                      {/* Metadata row */}
                      <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400 flex-wrap pt-1 border-t border-zinc-100 dark:border-zinc-800/80">
                        <span className="flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300">
                          <Clock className="w-3.5 h-3.5 text-red-500" />
                          {formatEventTimeWithLocal(ev.time, ev.date)}
                          {ev.endTime && ` - ${formatEventTimeWithLocal(ev.endTime, ev.endDate || ev.date)}`}
                        </span>
                        {ev.location && (
                          <span className="flex items-center gap-1.5 line-clamp-1">
                            <span className="relative inline-flex items-center justify-center">
                              <MapPin className={`w-3.5 h-3.5 shrink-0 ${ev.latitude !== undefined && ev.longitude !== undefined && ev.date === todayDateString ? 'text-red-500 animate-pulse' : 'text-red-500'}`} />
                              {ev.latitude !== undefined && ev.longitude !== undefined && ev.date === todayDateString && (
                                <span className="absolute -inset-1 rounded-full bg-red-500/20 animate-ping"></span>
                              )}
                            </span>
                            {ev.location}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Tv className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          {ev.channelName}
                        </span>
                      </div>

                      {/* Expandable Agenda */}
                      {ev.agenda && ev.agenda.length > 0 && (
                        <div className="pt-2">
                          <button
                            onClick={(e) => toggleAgenda(ev.id, e)}
                            className="text-sm font-bold text-zinc-600 dark:text-zinc-400 hover:text-red-600 flex items-center gap-1.5 transition-colors"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{isAgendaOpen ? 'Hide Agenda Schedule' : `View Agenda Schedule (${ev.agenda.length} items)`}</span>
                            {isAgendaOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>

                          {isAgendaOpen && (
                            <div className="mt-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 space-y-1.5 text-xs">
                              {ev.agenda.map((item, idx) => (
                                <div key={idx} className="flex items-start gap-2 text-zinc-700 dark:text-zinc-300">
                                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0"></span>
                                  <span>{item}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions Bar */}
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex-wrap">
                      <div className="flex items-center gap-2">
                        {/* Reminder Toggle */}
                        <button
                          onClick={(e) => handleOpenReminderModal(ev, e)}
                          className={`px-3 py-1.5 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all border ${
                            isReminder
                              ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300'
                              : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border-transparent text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          {isReminder ? (
                            <>
                              <BellRing className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              <span>{reminderMeta[ev.id]?.offsetMinutes !== undefined ? (reminderMeta[ev.id].offsetMinutes === 0 ? 'At Start' : `${reminderMeta[ev.id].offsetMinutes}m before`) : 'Reminder On'}</span>
                            </>
                          ) : (
                            <>
                              <Bell className="w-3.5 h-3.5" />
                              <span>Remind Me</span>
                            </>
                          )}
                        </button>

                        {/* Google Calendar Link */}
                        <a
                          href={generateGoogleCalendarUrl(ev)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 transition-colors"
                        >
                          <CalendarCheck className="w-3.5 h-3.5 text-blue-500" />
                          <span>Google Cal</span>
                        </a>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewEvent(ev);
                          }}
                          title="View Details"
                          className="px-3 py-1.5 rounded-xl text-sm font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>
                        <button
                          onClick={(e) => handleShareEvent(ev, e)}
                          title="Share Event"
                          className="px-3 py-1.5 rounded-xl text-sm font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 transition-colors"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Share</span>
                        </button>
                      </div>

                      {/* Video / Stream Action */}
                      <button
                        onClick={() => handlePlayRelatedVideo(ev)}
                        className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold flex items-center gap-1.5 shadow-sm shadow-red-600/20 active:scale-95 transition-all"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>{ev.status === 'live' ? 'Watch Live' : 'Watch Preview'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          VIEW 2: ARCHIVE EVENTS (DEDICATED VIEW)
         ========================================================================= */}
      {viewMode === 'archive' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Archive className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                Event Archives & Recorded Briefings ({archiveEvents.length})
              </h2>
            </div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Includes full replays, executive takeaways & outcome records
            </span>
          </div>

          {archiveEvents.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-8">
              <Archive className="w-12 h-12 text-zinc-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">No archived events match</h3>
              <p className="text-sm text-zinc-500 mt-1 max-w-md mx-auto">
                No past briefings found with current filters. Adjust your search or year filter to explore other recorded events.
              </p>
              <button
                onClick={() => {
                  setSelectedState('all');
                  setSelectedDistrict('all');
                  setSearchQuery('');
                  setArchiveYearFilter('all');
                }}
                className="mt-4 px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-xl"
              >
                Reset Archive Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4">
              {archiveEvents.map((ev) => {
                const isTakeawayOpen = Boolean(expandedTakeaways[ev.id]); // hidden by default for archives

                return (
                  <div
                    key={ev.id}
                    className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group space-y-4"
                  >
                    <div className="space-y-3">
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Concluded & Verified
                          </span>
                          <span className="text-xs text-zinc-400 flex items-center gap-1">
                            <Globe2 className="w-3 h-3" />
                            {ev.region}
                          </span>
                        </div>

                        {ev.replayDuration && (
                          <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-900/40 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                            <Film className="w-3 h-3" />
                            Replay: {ev.replayDuration}
                          </span>
                        )}
                      </div>

                      {ev.posterUrl && (
                        <div className="w-full aspect-video rounded-xl overflow-hidden mb-3 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800">
                          <img src={ev.posterUrl} alt={ev.title} className="w-full h-full object-cover" />
                        </div>
                      )}

                      {/* Event Title */}
                      <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors leading-snug">
                        {ev.title}
                      </h3>

                      {/* Description */}
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                        {ev.description}
                      </p>

                      {/* Recap Summary Box */}
                      {ev.recapSummary && (
                        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/80 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                            <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
                            <span>Executive Recap & Outcome</span>
                          </div>
                          <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                            {ev.recapSummary}
                          </p>
                        </div>
                      )}

                      {/* Key Takeaways */}
                      {ev.keyTakeaways && ev.keyTakeaways.length > 0 && (
                        <div className="pt-1">
                          <button
                            onClick={(e) => toggleTakeaway(ev.id, e)}
                            className="text-sm font-bold text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 flex items-center gap-1.5 transition-colors"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span>{isTakeawayOpen ? 'Hide Key Takeaways' : `Show Key Takeaways (${ev.keyTakeaways.length})`}</span>
                            {isTakeawayOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>

                          {isTakeawayOpen && (
                            <div className="mt-2 p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 space-y-1.5 text-xs">
                              {ev.keyTakeaways.map((takeaway, idx) => (
                                <div key={idx} className="flex items-start gap-2 text-zinc-700 dark:text-zinc-300">
                                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
                                  <span>{takeaway}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Metadata row */}
                      <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400 flex-wrap pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
                        <span className="flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300">
                          <CalendarCheck className="w-3.5 h-3.5 text-indigo-500" />
                          Held on {formatNewsDate(ev.date)}
                        </span>
                        {ev.location && (
                          <span className="flex items-center gap-1.5 line-clamp-1">
                            <span className="relative inline-flex items-center justify-center">
                              <MapPin className={`w-3.5 h-3.5 shrink-0 ${ev.latitude !== undefined && ev.longitude !== undefined && ev.date === todayDateString ? 'text-red-500 animate-pulse' : 'text-red-500'}`} />
                              {ev.latitude !== undefined && ev.longitude !== undefined && ev.date === todayDateString && (
                                <span className="absolute -inset-1 rounded-full bg-red-500/20 animate-ping"></span>
                              )}
                            </span>
                            {ev.location}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Tv className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          {ev.channelName}
                        </span>
                      </div>
                    </div>

                    {/* Actions Bar */}
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex-wrap">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewEvent(ev);
                          }}
                          title="View Details"
                          className="px-3 py-1.5 rounded-xl text-sm font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>
                        <button
                          onClick={(e) => handleShareEvent(ev, e)}
                          title="Share Event Briefing"
                          className="px-3 py-1.5 rounded-xl text-sm font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 transition-colors"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Share Recap</span>
                        </button>
                      </div>

                      {/* Watch Full Replay */}
                      <button
                        onClick={() => handlePlayRelatedVideo(ev)}
                        className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold flex items-center gap-1.5 shadow-sm shadow-indigo-600/20 active:scale-95 transition-all"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>Watch Full Replay</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          VIEW 3: CALENDAR MATRIX VIEW (DEFAULT)
         ========================================================================= */}
      {viewMode === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Calendar Month Grid */}
          <div className="lg:col-span-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3">
            {/* Month Header with Prev / Next */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
                  {monthNames[month]} {year}
                </h2>
                <button
                  onClick={goToToday}
                  className="px-2 py-0.5 text-xs font-bold rounded-md bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors"
                >
                  Today
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={prevMonth}
                  aria-label="Previous Month"
                  className="p-1 rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextMonth}
                  aria-label="Next Month"
                  className="p-1 rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-zinc-400 uppercase tracking-wider py-0.5 border-b border-zinc-100 dark:border-zinc-800">
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>

            {/* Days Grid with Fluid Motion Entrance Animation on Month Load */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${year}-${month}`}
                initial={{ opacity: 0, x: monthDirection > 0 ? 18 : monthDirection < 0 ? -18 : 0, scale: 0.99 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: monthDirection > 0 ? -18 : monthDirection < 0 ? 18 : 0, scale: 0.99 }}
                transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
                className="grid grid-cols-7 gap-1"
              >
                {/* Empty leading padding */}
                {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                  <div key={`empty-${i}`} className="min-h-[40px] sm:min-h-[50px] p-0.5 sm:p-1 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-lg opacity-40"></div>
                ))}

                {/* Days of Month */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const formattedDateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                  const isSelected = selectedDateStr === formattedDateStr;
                  const now = new Date();
                  const todayFormatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                  const isToday = formattedDateStr === todayFormatted;
                  const dayEvents = eventsByDate[formattedDateStr] || [];
                  const hasLive = dayEvents.some((e) => e.status === 'live');
                  const hasUpcoming = dayEvents.some((e) => e.status === 'upcoming');
                  const hasPast = dayEvents.some((e) => new Date(`${e.date}T00:00:00Z`).getTime() < baseToday);

                  return (
                    <motion.button
                      key={formattedDateStr}
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        duration: 0.2,
                        delay: Math.min(i * 0.005, 0.14),
                        ease: [0.25, 0.1, 0.25, 1],
                      }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setSelectedDateStr(formattedDateStr);
                        setIsDateDetailsModalOpen(true);
                      }}
                      className={`min-h-[40px] sm:min-h-[52px] p-1 sm:p-1.5 rounded-lg sm:rounded-xl text-left transition-all relative flex flex-col justify-between border ${
                        isSelected
                          ? 'bg-red-50 dark:bg-red-950/40 border-red-500 shadow-xs ring-1 ring-red-500'
                          : isToday
                          ? 'bg-red-50/60 dark:bg-red-950/30 border-2 border-red-500 shadow-sm ring-2 ring-red-500/20'
                          : 'bg-zinc-50/70 dark:bg-zinc-800/30 hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-200/60 dark:border-zinc-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-extrabold w-4 h-4 flex items-center justify-center rounded-full ${
                            isToday
                              ? 'bg-red-600 text-white'
                              : isSelected
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          {dayNum}
                        </span>
                        {hasLive && (
                          <span className={`w-1.5 h-1.5 rounded-full bg-red-600 ${formattedDateStr === todayDateString ? 'animate-ping' : ''}`}></span>
                        )}
                      </div>

                      {/* Event indicators */}
                      <div className="space-y-0.5 mt-0.5 w-full overflow-hidden">
                        {dayEvents.slice(0, 2).map((ev, evIdx) => (
                          <motion.div
                            key={ev.id}
                            initial={{ opacity: 0, x: -3, scale: 0.95 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            transition={{
                              duration: 0.18,
                              delay: 0.05 + Math.min(i * 0.005, 0.12) + evIdx * 0.04,
                              ease: 'easeOut',
                            }}
                            onMouseEnter={(e) => handleMouseEnterEvent(ev, e)}
                            onMouseLeave={handleMouseLeaveEvent}
                            className={`text-xs sm:text-xs font-semibold px-1 py-0.2 rounded truncate cursor-pointer transition-all ${
                              ev.status === 'live'
                                ? 'bg-red-600 text-white font-bold shadow-xs'
                                : new Date(`${ev.date}T00:00:00Z`).getTime() < baseToday
                                ? 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300'
                                : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200'
                            }`}
                          >
                            {ev.title}
                          </motion.div>
                        ))}
                        {dayEvents.length > 2 && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.2, delay: 0.12 }}
                            className="text-[10px] font-bold text-zinc-400 pl-0.5"
                          >
                            +{dayEvents.length - 2} more
                          </motion.div>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {/* Legend */}
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 pt-2.5 border-t border-zinc-100 dark:border-zinc-800 flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                  Live Event
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-600"></span>
                  Upcoming Scheduled
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  Concluded Archive
                </span>
              </div>
              <span className="text-xs">Selected: {selectedDateStr}</span>
            </div>
          </div>

          {/* Day Agenda Panel for Selected Date */}
          <div className="lg:col-span-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2.5">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                    Agenda for {formatNewsDate(selectedDateStr)}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {selectedDateEvents.length} event{selectedDateEvents.length === 1 ? '' : 's'} scheduled
                  </p>
                </div>
                <button
                  onClick={() => {
                    setNewEventDate(selectedDateStr);
                    setIsAddModalOpen(true);
                  }}
                  className="p-1.5 bg-red-50 dark:bg-red-950/60 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 rounded-lg transition-colors"
                  title="Add Event on this date"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {selectedDateEvents.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <CalendarIcon className="w-6 h-6 text-zinc-400 mx-auto" />
                  <p className="text-xs font-semibold text-zinc-500">No scheduled news broadcasts on this date</p>
                  <button
                    onClick={() => {
                      setNewEventDate(selectedDateStr);
                      setIsAddModalOpen(true);
                    }}
                    className="text-xs font-bold text-red-600 hover:underline"
                  >
                    + Schedule coverage on {selectedDateStr}
                  </button>
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedDateStr}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-2.5 max-h-[385px] overflow-y-auto no-scrollbar pr-1"
                  >
                    {selectedDateEvents.map((ev, idx) => {
                      const isReminder = reminders.includes(ev.id);
                      return (
                        <motion.div
                          key={ev.id}
                          initial={{ opacity: 0, y: 12, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{
                            duration: 0.24,
                            delay: Math.min(idx * 0.04, 0.24),
                            ease: [0.25, 0.1, 0.25, 1],
                          }}
                          whileHover={{ y: -1 }}
                          onMouseEnter={(e) => handleMouseEnterEvent(ev, e)}
                          onMouseLeave={handleMouseLeaveEvent}
                          className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 space-y-2 hover:border-red-400 transition-colors cursor-pointer"
                        >
                          {/* Event Heading & Status on Top */}
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs sm:text-[13px] font-bold text-zinc-900 dark:text-white leading-snug flex-1">
                              {ev.title}
                            </h4>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 ${
                                ev.status === 'live'
                                  ? (ev.date === todayDateString ? 'bg-red-600 text-white animate-pulse' : 'bg-red-600 text-white')
                                  : new Date(`${ev.date}T00:00:00Z`).getTime() < baseToday
                                  ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                                  : 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                              }`}
                            >
                              {ev.status === 'live' ? 'live' : new Date(`${ev.date}T00:00:00Z`).getTime() < baseToday ? 'archive' : 'upcoming'}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-red-500 shrink-0" />
                              {ev.time} {ev.endTime && `- ${ev.endTime}`} • {formatNewsDate(ev.date)}
                            </span>
                          </div>

                          {ev.tags && ev.tags.length > 0 && (
                            <div className="flex items-center gap-1 flex-wrap">
                              {ev.tags.map((tag) => (
                                <span key={tag} className={`px-1.5 py-0.2 rounded text-xs font-bold ${getTagColorClass(tag)}`}>
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {ev.posterUrl && (
                            <div className="w-full aspect-video rounded-lg overflow-hidden my-1.5 border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800">
                              <img src={ev.posterUrl} alt={ev.title} className="w-full h-full object-cover" />
                            </div>
                          )}

                          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                            {ev.description}
                          </p>

                          <div className="flex items-center justify-between pt-1.5 border-t border-zinc-100 dark:border-zinc-800/60 text-xs">
                            <span className="text-xs text-zinc-400 line-clamp-1">{ev.channelName}</span>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPreviewEvent(ev);
                                }}
                                className="px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded text-xs flex items-center gap-1 font-semibold transition-colors"
                                title="View Details"
                              >
                                <Eye className="w-3 h-3" />
                                <span className="hidden sm:inline">View</span>
                              </button>
                              <button
                                onClick={(e) => handleShareEvent(ev, e)}
                                className="px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded text-xs flex items-center gap-1 font-semibold transition-colors"
                                title="Share Event"
                              >
                                <Share2 className="w-3 h-3" />
                                <span className="hidden sm:inline">Share</span>
                              </button>
                              <button
                                onClick={(e) => handleOpenReminderModal(ev, e)}
                                className="px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded text-xs flex items-center gap-1 font-semibold transition-colors"
                                title={isReminder ? 'Configure Reminder Offset' : 'Set Reminder'}
                              >
                                {isReminder ? (
                                  <BellRing className="w-3 h-3 text-amber-500 fill-amber-500" />
                                ) : (
                                  <Bell className="w-3 h-3" />
                                )}
                              </button>
                              <button
                                onClick={() => handlePlayRelatedVideo(ev)}
                                className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-bold flex items-center gap-1 ml-1"
                              >
                                <Play className="w-2.5 h-2.5 fill-white" />
                                <span>{new Date(`${ev.date}T00:00:00Z`).getTime() < baseToday ? 'Replay' : 'Watch'}</span>
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* Quick jump to upcoming & archive */}
            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-2">
              <button
                onClick={() => setViewMode('upcoming')}
                className="flex-1 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-300 text-center transition-colors"
              >
                All Upcoming ({upcomingEvents.length})
              </button>
              <button
                onClick={() => setViewMode('archive')}
                className="flex-1 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-xs font-bold text-indigo-700 dark:text-indigo-300 text-center transition-colors"
              >
                Archive ({archiveEvents.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 4: LIVE RADAR (ALL LIVE BROADCASTS)
         ========================================================================= */}
      {viewMode === 'live' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-bold text-lg">
            <Radio className="w-5 h-5 text-red-600 animate-pulse" />
            <span>Currently Active Live Broadcasts & Continuous Feeds</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4">
            {events.filter((e) => e.status === 'live').map((ev) => (
              <div
                key={ev.id}
                className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border-2 border-red-500/80 shadow-lg space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-1 rounded-full bg-red-600 text-white text-xs font-black uppercase flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
                      Live Radar Active
                    </span>
                    <span className="text-xs font-bold text-zinc-500">{ev.time}{ev.endTime && ` - ${ev.endTime}`}</span>
                  </div>
                  
                  {ev.posterUrl && (
                    <div className="w-full aspect-video rounded-xl overflow-hidden mb-3 border border-red-500/20 bg-zinc-100 dark:bg-zinc-800">
                      <img src={ev.posterUrl} alt={ev.title} className="w-full h-full object-cover" />
                    </div>
                  )}

                  <h3 className="text-base font-bold text-zinc-900 dark:text-white leading-snug">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-3">
                    {ev.description}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handlePlayRelatedVideo(ev)}
                    className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-md shadow-red-600/30 active:scale-95 transition-all"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Join Live Broadcast</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewEvent(ev);
                    }}
                    title="View Details"
                    className="p-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold flex items-center justify-center transition-all"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => handleShareEvent(ev, e)}
                    title="Share Live Event"
                    className="p-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold flex items-center justify-center transition-all"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 5: TIMELINE AGENDA (FULL MASTER SCHEDULE)
         ========================================================================= */}
      {viewMode === 'timeline' && (
        <div className="space-y-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Master News Timeline</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">All upcoming summits and archived briefings in chronological order</p>
            </div>
            <span className="text-xs font-bold text-zinc-400">{filteredEvents.length} events loaded</span>
          </div>

          <div className="relative pl-6 border-l-2 border-red-500/40 space-y-6 pt-2">
            {filteredEvents.map((ev) => (
              <div key={ev.id} className="relative group">
                {/* Timeline node */}
                <div className={`absolute -left-[31px] top-1.5 w-4 h-4 rounded-full border-2 border-white dark:border-zinc-900 ${
                  ev.status === 'live' ? 'bg-red-600 ring-4 ring-red-500/30' : new Date(`${ev.date}T00:00:00Z`).getTime() < baseToday ? 'bg-indigo-500' : 'bg-zinc-400'
                }`}></div>

                <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 hover:border-red-400 transition-all space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">{ev.time}{ev.endTime && ` - ${ev.endTime}`}</span>
                    </div>
                    <button
                      onClick={() => handlePlayRelatedVideo(ev)}
                      className="text-sm font-bold text-red-600 hover:underline flex items-center gap-1"
                    >
                      <Play className="w-3 h-3 fill-red-600" />
                      <span>{new Date(`${ev.date}T00:00:00Z`).getTime() < baseToday ? 'Replay' : 'Watch'}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white flex-1">{ev.title}</h4>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-extrabold text-red-600 dark:text-red-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded">
                        {formatNewsDate(ev.date)}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase shrink-0 ${
                        ev.status === 'live'
                          ? (ev.date === todayDateString ? 'bg-red-600 text-white animate-pulse' : 'bg-red-600 text-white')
                          : new Date(`${ev.date}T00:00:00Z`).getTime() < baseToday
                          ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                          : 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                      }`}>
                        {ev.status === 'live' ? 'live' : new Date(`${ev.date}T00:00:00Z`).getTime() < baseToday ? 'archive' : 'upcoming'}
                      </span>
                    </div>
                  </div>

                  {ev.tags && ev.tags.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {ev.tags.map((tag) => (
                        <span key={tag} className={`px-2 py-0.5 rounded-md text-xs font-bold ${getTagColorClass(tag)}`}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-zinc-600 dark:text-zinc-300">{ev.description}</p>
                  
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewEvent(ev);
                      }}
                      className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg flex items-center gap-1.5 text-sm font-semibold transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                    <button
                      onClick={(e) => handleShareEvent(ev, e)}
                      className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg flex items-center gap-1.5 text-sm font-semibold transition-colors"
                      title="Share Event"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* =========================================================================
          SCHEDULE / ADD EVENT MODAL
         ========================================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl p-6 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-red-600" />
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                  Add Event
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Close modal"
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddEventSubmit} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. UN Environmental Envoy Press Briefing"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none text-zinc-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    value={newEventContactName}
                    onChange={(e) => setNewEventContactName(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Director"
                    value={newEventContactDesignation}
                    onChange={(e) => setNewEventContactDesignation(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Organization
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Acme Corp"
                    value={newEventContactOrganization}
                    onChange={(e) => setNewEventContactOrganization(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                 <div>
                   <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                     Contact Number
                   </label>
                   <input
                     type="text"
                     placeholder="e.g. +91 9440566494"
                     value={newEventContactNumber}
                     onChange={(e) => setNewEventContactNumber(e.target.value)}
                     className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white"
                   />
                 </div>
                 <div>
                   <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                     Contact Email
                   </label>
                   <input
                     type="email"
                     placeholder="e.g. press@geddada.com"
                     value={newEventContactEmail}
                     onChange={(e) => setNewEventContactEmail(e.target.value)}
                     className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white"
                   />
                 </div>
               </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                 <div>
                   <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                     Entry Fee
                   </label>
                   <select
                     value={newEventEntryFeeType}
                     onChange={(e) => setNewEventEntryFeeType(e.target.value as 'free' | 'paid')}
                     className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white"
                   >
                     <option value="free">Free</option>
                     <option value="paid">Paid</option>
                   </select>
                 </div>
                 {newEventEntryFeeType === 'paid' && (
                   <div>
                     <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                       Fee Amount
                     </label>
                     <input
                       type="text"
                       placeholder="e.g. ₹ 1000/-"
                       value={newEventEntryFeeAmount}
                       onChange={(e) => setNewEventEntryFeeAmount(e.target.value)}
                       className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white"
                     />
                   </div>
                 )}
               </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Start Date * {newEventDate && <span className="font-normal text-zinc-500 dark:text-zinc-400 ml-1">({formatNewsDate(newEventDate)})</span>}
                  </label>
                  <input
                    type="date"
                    required
                    min={todayDateString}
                    value={newEventDate}
                    onChange={(e) => {
                      const newStart = e.target.value;
                      setNewEventDate(newStart);
                      if (newEventEndDate && new Date(newStart) > new Date(newEventEndDate)) {
                        setNewEventEndDate(newStart);
                      }
                    }}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Start Time (IST) * {newEventTime && <span className="font-normal text-zinc-500 dark:text-zinc-400 ml-1">({newEventTime})</span>}
                  </label>
                  <select
                    required
                    value={newEventTime}
                    onChange={(e) => setNewEventTime(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white"
                  >
                    {TIME_OPTIONS.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1 text-zinc-500">
                    End Date (Optional) {newEventEndDate && <span className="font-normal text-zinc-400 ml-1">({formatNewsDate(newEventEndDate)})</span>}
                  </label>
                  <input
                    type="date"
                    min={newEventDate}
                    value={newEventEndDate}
                    onChange={(e) => setNewEventEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1 text-zinc-500">
                    End Time (Optional) {newEventEndTime && <span className="font-normal text-zinc-400 ml-1">({newEventEndTime})</span>}
                  </label>
                  <select
                    value={newEventEndTime}
                    onChange={(e) => setNewEventEndTime(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white"
                  >
                    <option value="">Select End Time</option>
                    {TIME_OPTIONS.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
              </div>



              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-red-600" />
                    State / Province
                  </label>
                  <select
                    value={newEventState}
                    onChange={(e) => handleNewEventStateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white text-xs"
                  >
                    {sortedLocations.map((loc) => (
                      <option key={loc.state} value={loc.state}>{loc.state}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    District
                  </label>
                  <select
                    value={newEventDistrict}
                    onChange={(e) => handleNewEventDistrictChange(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white text-xs"
                  >
                    {currentDistricts.map((dist) => (
                      <option key={dist.name} value={dist.name}>{dist.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    City
                  </label>
                  <select
                    value={newEventCity}
                    onChange={(e) => setNewEventCity(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white text-xs"
                  >
                    {currentCities.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Location / Venue
                </label>
                <input
                  type="text"
                  placeholder="e.g. Geneva Conference Hall / Virtual Stream"
                  value={newEventLocation}
                  onChange={(e) => setNewEventLocation(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-red-600" />
                    Event Geolocation (GPS Coordinates)
                  </label>
                  <button
                    type="button"
                    onClick={handleInsertGeolocation}
                    className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1 cursor-pointer bg-red-50 dark:bg-red-950/50 px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-900 shadow-sm transition-all hover:bg-red-100"
                  >
                    📍 Insert Geolocation
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    step="any"
                    placeholder="Latitude (e.g. 37.7749)"
                    value={newEventLat}
                    onChange={(e) => setNewEventLat(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white text-xs"
                  />
                  <input
                    type="number"
                    step="any"
                    placeholder="Longitude (e.g. -122.4194)"
                    value={newEventLng}
                    onChange={(e) => setNewEventLng(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white text-xs"
                  />
                </div>
              </div>



              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Description & Agenda
                </label>
                <textarea
                  rows={2}
                  placeholder="Key topics, keynote speakers, and accredited press details..."
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-transparent focus:border-red-500 focus:outline-none text-zinc-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    User Profile Image
                  </label>
                  <div className="flex items-center gap-3">
                    {newEventUserImage && (
                      <img src={newEventUserImage} alt="Avatar Preview" className="w-9 h-9 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0" />
                    )}
                    <label className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white text-xs font-bold rounded-xl cursor-pointer transition-all shadow-md shadow-red-600/30 active:scale-95">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              const res = ev.target?.result as string;
                              if (res) setNewEventUserImage(res);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Poster Image
                  </label>
                  <div className="flex items-center gap-3">
                    {newEventPosterUrl && (
                      <img src={newEventPosterUrl} alt="Poster Preview" className="w-16 h-9 rounded-md object-cover border border-zinc-200 dark:border-zinc-700 shrink-0" />
                    )}
                    <label className="flex items-center gap-1.5 px-4 py-2 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold rounded-xl cursor-pointer transition-all active:scale-95">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload poster</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              const res = ev.target?.result as string;
                              if (res) setNewEventPosterUrl(res);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-sm font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handlePreviewClick}
                  className="px-5 py-2 bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-800 dark:text-zinc-200 font-bold text-sm rounded-xl active:scale-95 transition-all"
                >
                  Preview
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl shadow-md shadow-red-600/20 active:scale-95 transition-all"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Set Reminder Offset Modal */}
      {reminderModalEvent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-md:w-full max-w-md p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">Set Reminder</h3>
                  <p className="text-xs text-zinc-500">Configure local browser notification alert offset</p>
                </div>
              </div>
              <button
                onClick={() => setReminderModalEvent(null)}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800">
              <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 line-clamp-1">{reminderModalEvent.title}</h4>
              <div className="flex items-center gap-3 text-xs text-zinc-500">
                <span>{formatNewsDate(reminderModalEvent.date)}</span>
                <span>•</span>
                <span>{reminderModalEvent.time}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                Notify me before event starts:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'At event start', value: 0 },
                  { label: '5 minutes prior', value: 5 },
                  { label: '15 minutes prior', value: 15 },
                  { label: '30 minutes prior', value: 30 },
                  { label: '1 hour prior', value: 60 },
                  { label: '2 hours prior', value: 120 },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSelectedReminderOffset(opt.value)}
                    className={`px-3 py-2.5 rounded-xl text-sm font-bold text-left transition-all border ${
                      selectedReminderOffset === opt.value
                        ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-transparent hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800">
              {reminders.includes(reminderModalEvent.id) ? (
                <button
                  type="button"
                  onClick={(e) => handleRemoveReminder(reminderModalEvent.id, e)}
                  className="px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-xl transition-colors"
                >
                  Remove Reminder
                </button>
              ) : <div />}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReminderModalEvent(null)}
                  className="px-4 py-2 text-sm font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveReminderOffset}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm rounded-xl shadow-md shadow-amber-500/20 active:scale-95 transition-all"
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event Preview Modal (Enlarged & Enhanced) */}
      {previewEvent && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 overflow-y-auto no-scrollbar">
          <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-md transition-opacity"
            onClick={() => setPreviewEvent(null)}
          />
          <div 
            className="relative w-full max-w-2xl sm:max-w-3xl my-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3 bg-zinc-50/70 dark:bg-zinc-800/40">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${getTagColorClass(previewEvent.category || 'News')}`}>
                  {previewEvent.category || 'News'}
                </span>
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                  previewEvent.status === 'live'
                    ? 'bg-red-600 text-white animate-pulse'
                    : new Date(`${previewEvent.date}T00:00:00Z`).getTime() < baseToday
                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                }`}>
                  <span className="w-2 h-2 rounded-full bg-current"></span>
                  {previewEvent.status === 'live' ? 'Live Broadcast' : new Date(`${previewEvent.date}T00:00:00Z`).getTime() < baseToday ? 'Archived Broadcast' : 'Upcoming Event'}
                </span>
                {previewEvent.region && (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                    {previewEvent.region}
                  </span>
                )}
              </div>
              <button
                onClick={() => setPreviewEvent(null)}
                className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-6 sm:p-8 space-y-6 overflow-y-auto no-scrollbar flex-1 text-zinc-900 dark:text-white">
              
              {/* Event Poster / Visual Banner */}
              {previewEvent.posterUrl && (
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800 shadow-md">
                  <img src={previewEvent.posterUrl} alt={previewEvent.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                    <span className="text-white text-xs font-semibold px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-lg">
                      Official Broadcast Feed
                    </span>
                  </div>
                </div>
              )}

              {/* Title & Channel Heading */}
              <div className="space-y-3">
                <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white leading-tight">
                  {previewEvent.title}
                </h3>
                <div className="flex items-center gap-3 pt-1">
                  <div>
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{previewEvent.channelName}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Broadcasting Network</p>
                  </div>
                </div>
              </div>

              {/* Key Details Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Date & Time */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    <Clock className="w-4 h-4 text-red-500" />
                    <span>Schedule & Timing</span>
                  </div>
                  <p className="text-sm font-bold text-zinc-900 dark:text-white">
                    {formatNewsDate(previewEvent.date)}
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    {formatEventTimeWithLocal(previewEvent.time, previewEvent.date)}
                    {previewEvent.endTime && ` - ${formatEventTimeWithLocal(previewEvent.endTime, previewEvent.endDate || previewEvent.date)}`}
                  </p>
                </div>

                {/* Location */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    <Globe2 className="w-4 h-4 text-indigo-500" />
                    <span>Location & Venue</span>
                  </div>
                  <p className="text-sm font-bold text-zinc-900 dark:text-white line-clamp-1">
                    {previewEvent.location || 'Online / Global Broadcast'}
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    {previewEvent.region}
                  </p>
                </div>

                {/* Contact Information */}
                {(previewEvent.contactName || previewEvent.contactOrganization) && (
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 space-y-1.5 sm:col-span-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-300">
                      <User className="w-4 h-4 text-amber-500" />
                      <span>Contact & Spokesperson</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div>
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">
                          {previewEvent.contactName || 'Event Coordinator'}
                        </p>
                        {(previewEvent.contactDesignation || previewEvent.contactOrganization) && (
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {[previewEvent.contactDesignation, previewEvent.contactOrganization].filter(Boolean).join(' at ')}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        {previewEvent.contactNumber && (
                          <a href={`tel:${previewEvent.contactNumber}`} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:text-emerald-600 transition-colors font-medium">
                            <Phone className="w-3.5 h-3.5 text-emerald-500" />
                            <span>{previewEvent.contactNumber}</span>
                          </a>
                        )}
                        {previewEvent.contactEmail && (
                          <a href={`mailto:${previewEvent.contactEmail}`} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:text-blue-600 transition-colors font-medium">
                            <Mail className="w-3.5 h-3.5 text-blue-500" />
                            <span>{previewEvent.contactEmail}</span>
                          </a>
                        )}
                        {previewEvent.entryFeeType && (
                          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-semibold">
                            <Ticket className="w-3.5 h-3.5 text-pink-500" />
                            <span>{previewEvent.entryFeeType === 'paid' ? previewEvent.entryFeeAmount || 'Paid Entry' : 'Free Entry'}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Event Description */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                  Event Overview & Briefing
                </h4>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed bg-zinc-50/50 dark:bg-zinc-800/30 p-4 rounded-2xl border border-zinc-200/60 dark:border-zinc-800/60">
                  {previewEvent.description}
                </p>
              </div>

              {/* Executive Recap / Outcomes (if available) */}
              {previewEvent.recapSummary && (
                <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-900 dark:text-indigo-200">
                    <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Executive Recap & Outcome</span>
                  </div>
                  <p className="text-xs sm:text-sm text-indigo-950 dark:text-indigo-200 leading-relaxed">
                    {previewEvent.recapSummary}
                  </p>
                </div>
              )}

              {/* Key Takeaways (if available) */}
              {previewEvent.keyTakeaways && previewEvent.keyTakeaways.length > 0 && (
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 space-y-3">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Key Takeaways & Points of Note ({previewEvent.keyTakeaways.length})</span>
                  </h4>
                  <div className="space-y-2">
                    {previewEvent.keyTakeaways.map((takeaway, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                        <span className="leading-relaxed">{takeaway}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Agenda timeline (if available) */}
              {previewEvent.agenda && previewEvent.agenda.length > 0 && (
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 space-y-3">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <ListOrdered className="w-4 h-4 text-red-500" />
                    <span>Official Schedule Agenda</span>
                  </h4>
                  <div className="space-y-2">
                    {previewEvent.agenda.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-xs text-zinc-700 dark:text-zinc-300 p-2.5 rounded-xl bg-white dark:bg-zinc-800/80 border border-zinc-200/50 dark:border-zinc-700/50">
                        <span className="w-5 h-5 rounded-full bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-400 font-bold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags list */}
              {previewEvent.tags && previewEvent.tags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap pt-2">
                  <span className="text-xs font-bold text-zinc-400 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Topics:
                  </span>
                  {previewEvent.tags.map((tag) => (
                    <span key={tag} className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${getTagColorClass(tag)}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Actions Footer */}
            <div className="p-4 sm:p-6 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-800/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => handleShareEvent(previewEvent, e)}
                  className="px-3.5 py-2.5 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all shadow-xs"
                  title="Share Event"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => handleToggleWatchLaterEvent(previewEvent, e)}
                  className={`py-2.5 px-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs ${
                    watchLaterEventIds.includes(previewEvent.id)
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                      : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>{watchLaterEventIds.includes(previewEvent.id) ? 'Saved for Later' : 'Save'}</span>
                </button>

                {previewEvent.status !== 'archive' && new Date(`${previewEvent.date}T00:00:00Z`).getTime() >= baseToday && (
                  <button
                    type="button"
                    onClick={(e) => handleOpenReminderModal(previewEvent, e)}
                    className={`py-2.5 px-3.5 rounded-xl text-sm font-bold flex items-center gap-1.5 border transition-all shadow-xs ${
                      reminders.includes(previewEvent.id)
                        ? 'bg-amber-500 text-white border-amber-600 hover:bg-amber-600'
                        : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                    <span>{reminders.includes(previewEvent.id) ? 'Reminder Set' : 'Set Reminder'}</span>
                  </button>
                )}
              </div>

              {onSelectVideo && previewEvent.id !== 'evt-preview' && (
                <button
                  type="button"
                  onClick={() => {
                    const matchedVideo = videos.find(v => v.title.toLowerCase().includes(previewEvent.title.toLowerCase()) || previewEvent.title.toLowerCase().includes(v.title.toLowerCase())) || {
                      id: previewEvent.id,
                      title: previewEvent.title,
                      description: previewEvent.description,
                      thumbnailUrl: previewEvent.posterUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=60',
                      duration: '45:00',
                      views: '12K',
                      timestamp: previewEvent.timestamp,
                      channelId: previewEvent.channelId || 'ch-news',
                      channelTitle: previewEvent.channelName,
                      channelAvatar: previewEvent.channelAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
                      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
                      category: previewEvent.category || 'News',
                      likes: '1.2K',
                      commentsCount: 84
                    };
                    onSelectVideo(matchedVideo as Video);
                    setPreviewEvent(null);
                  }}
                  className="py-2.5 px-5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-md shadow-red-600/30 active:scale-95 transition-all"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>{previewEvent.status === 'live' ? 'Join Live Stream' : new Date(`${previewEvent.date}T00:00:00Z`).getTime() < baseToday ? 'Watch Replay' : 'Watch Broadcast'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Hover Preview Popover */}
      {hoveredEvent && popoverPos && (
        <div
          style={{ top: popoverPos.top, left: popoverPos.left }}
          onMouseEnter={() => {
            if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
          }}
          onMouseLeave={handleMouseLeaveEvent}
          className="fixed z-50 w-80 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-4 space-y-3 animate-in fade-in zoom-in-95 duration-150 pointer-events-auto"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${getTagColorClass(hoveredEvent.category || 'News')}`}>
                  {hoveredEvent.category || 'News'}
                </span>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                  hoveredEvent.status === 'live'
                    ? 'bg-red-600 text-white animate-pulse'
                    : new Date(`${hoveredEvent.date}T00:00:00Z`).getTime() < baseToday
                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                }`}>
                  {hoveredEvent.status === 'live' ? '🔴 Live Now' : new Date(`${hoveredEvent.date}T00:00:00Z`).getTime() < baseToday ? 'Replay' : 'Upcoming'}
                </span>
              </div>
              
              {hoveredEvent.posterUrl && (
                <div className="w-full aspect-video rounded-xl overflow-hidden my-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800">
                  <img src={hoveredEvent.posterUrl} alt={hoveredEvent.title} className="w-full h-full object-cover" />
                </div>
              )}

              <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-snug">
                {hoveredEvent.title}
              </h4>
            </div>
            <button
              onClick={() => setHoveredEvent(null)}
              className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              ✕
            </button>
          </div>

          <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-300">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span className="font-semibold">{formatEventTimeWithLocal(hoveredEvent.time, hoveredEvent.date)}{hoveredEvent.endTime && ` - ${formatEventTimeWithLocal(hoveredEvent.endTime, hoveredEvent.endDate || hoveredEvent.date)}`} ({formatNewsDate(hoveredEvent.date)})</span>
            </div>
            {hoveredEvent.location && (
              <div className="flex items-center gap-2">
                <Globe2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="truncate">{hoveredEvent.location}</span>
              </div>
            )}
            {hoveredEvent.contactName && (
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="font-medium">
                  {hoveredEvent.contactName}
                  {(hoveredEvent.contactDesignation || hoveredEvent.contactOrganization) && (
                    <span className="text-zinc-500 dark:text-zinc-400">
                      , {[hoveredEvent.contactDesignation, hoveredEvent.contactOrganization].filter(Boolean).join(' at ')}
                    </span>
                  )}
                </span>
              </div>
            )}
            {hoveredEvent.contactNumber && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <a href={`tel:${hoveredEvent.contactNumber}`} className="hover:underline font-medium">{hoveredEvent.contactNumber}</a>
              </div>
            )}
            {hoveredEvent.contactEmail && (
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <a href={`mailto:${hoveredEvent.contactEmail}`} className="hover:underline font-medium">{hoveredEvent.contactEmail}</a>
              </div>
            )}
            {hoveredEvent.entryFeeType && (
              <div className="flex items-center gap-2">
                <Ticket className="w-3.5 h-3.5 text-pink-500 shrink-0" />
                <span className="font-medium">
                  Entry Fee: {hoveredEvent.entryFeeType === 'paid' ? hoveredEvent.entryFeeAmount || 'Paid' : 'Free'}
                </span>
              </div>
            )}
            <p className="text-zinc-500 dark:text-zinc-400 text-xs line-clamp-2 pt-1 border-t border-zinc-100 dark:border-zinc-800">
              {hoveredEvent.description}
            </p>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={() => {
                setPreviewEvent(hoveredEvent);
                setHoveredEvent(null);
              }}
              className="px-2.5 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-all"
              title="View Details"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => handleShareEvent(hoveredEvent, e)}
              className="px-2.5 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl transition-all"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => handleToggleWatchLaterEvent(hoveredEvent, e)}
              className={`flex-1 py-2 px-3 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs ${
                watchLaterEventIds.includes(hoveredEvent.id)
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{watchLaterEventIds.includes(hoveredEvent.id) ? 'Saved' : 'Save'}</span>
            </button>
            {onSelectVideo && (
              <button
                type="button"
                onClick={() => {
                  const matchedVideo = videos.find(v => v.title.toLowerCase().includes(hoveredEvent.title.toLowerCase()) || hoveredEvent.title.toLowerCase().includes(v.title.toLowerCase())) || {
                    id: hoveredEvent.id,
                    title: hoveredEvent.title,
                    description: hoveredEvent.description,
                    thumbnailUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=60',
                    duration: '45:00',
                    views: '12K',
                    timestamp: hoveredEvent.timestamp,
                    channelId: 'ch-news',
                    channelTitle: hoveredEvent.channelName,
                    channelAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60',
                    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
                    category: hoveredEvent.category || 'News',
                    likes: '1.2K',
                    commentsCount: 84
                  };
                  onSelectVideo(matchedVideo as Video);
                  setHoveredEvent(null);
                }}
                className="py-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold flex items-center gap-1 shadow-md shadow-red-600/20 active:scale-95 transition-all"
              >
                <span>Watch</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Date Details Modal */}
      {isDateDetailsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200" onClick={() => setIsDateDetailsModalOpen(false)}>
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-2xl sm:max-w-3xl max-h-[90vh] overflow-y-auto no-scrollbar shadow-2xl p-6 sm:p-8 animate-in zoom-in-95" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4 mb-5">
              <div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-red-600" />
                  Events for {formatNewsDate(selectedDateStr)}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {selectedDateEvents.length} scheduled news broadcast{selectedDateEvents.length === 1 ? '' : 's'}
                </p>
              </div>
              <button
                onClick={() => setIsDateDetailsModalOpen(false)}
                className="p-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full text-zinc-500 dark:text-zinc-400 transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedDateEvents.length === 0 ? (
              <div className="py-14 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
                  <CalendarIcon className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-zinc-800 dark:text-zinc-200">No scheduled news broadcasts on this date</h4>
                  <p className="text-xs text-zinc-500">Plan coverage or add scheduled press events for this date.</p>
                </div>
                <button
                  onClick={() => {
                    setIsDateDetailsModalOpen(false);
                    setNewEventDate(selectedDateStr);
                    setIsAddModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold shadow-md shadow-red-600/20 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Schedule coverage on {formatNewsDate(selectedDateStr)}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {selectedDateEvents.map((ev) => {
                  return (
                    <div
                      key={ev.id}
                      onClick={() => {
                        setIsDateDetailsModalOpen(false);
                        setPreviewEvent(ev);
                      }}
                      className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 space-y-3.5 hover:border-red-400 dark:hover:border-red-500 cursor-pointer transition-all group hover:shadow-md"
                    >
                      {/* Event Heading & Status Badge on Top */}
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-base font-bold text-zinc-900 dark:text-white group-hover:text-red-500 transition-colors flex-1 leading-snug">
                          {ev.title}
                        </h4>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase shrink-0 ${
                          ev.status === 'live'
                            ? 'bg-red-600 text-white animate-pulse'
                            : new Date(`${ev.date}T00:00:00Z`).getTime() < baseToday
                            ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                            : 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                        }`}>
                          {ev.status}
                        </span>
                      </div>

                      {/* Time & Channel */}
                      <div className="flex items-center justify-between gap-3 flex-wrap text-xs text-zinc-600 dark:text-zinc-400">
                        <span className="flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-zinc-200">
                          <Clock className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          {ev.time} {ev.endTime && `- ${ev.endTime}`}
                        </span>
                        <span className="flex items-center gap-1">
                          <Tv className="w-3.5 h-3.5 text-zinc-400" />
                          {ev.channelName}
                        </span>
                      </div>
                      
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {ev.description}
                      </p>

                      <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-zinc-200/50 dark:border-zinc-700/50">
                        {ev.tags && ev.tags.length > 0 ? (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {ev.tags.slice(0, 4).map((tag) => (
                              <span key={tag} className={`px-2 py-0.5 rounded-md text-xs font-bold ${getTagColorClass(tag)}`}>
                                {tag}
                              </span>
                            ))}
                          </div>
                        ) : <div />}
                        
                        <span className="text-xs font-bold text-red-600 dark:text-red-400 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                          View Full Details &rarr;
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}



    </div>
  );
};
