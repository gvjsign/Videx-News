import { Video, Channel, NewsEvent } from '../types';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Tag,
  Radio,
  Plus,
  Bell,
  BellRing,
  CalendarCheck,
  Play,
  Archive,
  Search,
  CheckCircle2,
  User,
  Phone,
  Mail,
  ChevronDown,
  ChevronUp,
  X,
  ExternalLink,
  Download,
  AlertCircle,
  Sparkles,
  Ticket,
  Trash2,
  Hourglass,
  Layers,
} from 'lucide-react';
import React, { useState, useMemo, useEffect } from 'react';
import {
  getAllNewsEvents,
  saveNewsEvent,
  deleteNewsEvent,
  getEventsForChannel,
  EVENTS_UPDATED_EVENT,
  isEventLive,
  isEventUpcoming,
  isEventArchive,
  parseAnyDateToISO,
} from '../utils/eventsManager';

interface ChannelEventsSectionProps {
  channel: Channel;
  channelVideos?: Video[];
  onSelectVideo?: (video: Video) => void;
  currentUser?: any;
}

export const ChannelEventsSection: React.FC<ChannelEventsSectionProps> = ({
  channel,
  channelVideos = [],
  onSelectVideo,
  currentUser,
}) => {
  const [allEvents, setAllEvents] = useState<NewsEvent[]>(() => getAllNewsEvents());
  const [filterTab, setFilterTab] = useState<'all' | 'live' | 'upcoming' | 'archive'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Reminders state from localStorage
  const [reminders, setReminders] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('videx_event_reminders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Expanded cards state
  const [expandedAgendas, setExpandedAgendas] = useState<Record<string, boolean>>({});
  const [expandedTakeaways, setExpandedTakeaways] = useState<Record<string, boolean>>({});

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedEventModal, setSelectedEventModal] = useState<NewsEvent | null>(null);

  // New Event Form State
  const todayStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
  const [newTitle, setNewTitle] = useState('');
  const [newStatus, setNewStatus] = useState<'live' | 'upcoming' | 'archive'>('upcoming');
  const [newDate, setNewDate] = useState(todayStr);
  const [newTime, setNewTime] = useState('11:00 IST');
  const [newEndDate, setNewEndDate] = useState('');
  const [newEndTime, setNewEndTime] = useState('');
  const [newLocation, setNewLocation] = useState(
    channel.locationInfo?.district
      ? `${channel.locationInfo.district} Convention Center, ${channel.locationInfo.state || ''}`
      : `${channel.name} Media Hall`
  );
  const [newDesc, setNewDesc] = useState('');
  const [newPosterUrl, setNewPosterUrl] = useState(channel.bannerUrl || '');
  const [newTags, setNewTags] = useState(channel.name);
  const [newAgenda, setNewAgenda] = useState('');
  const [newRecap, setNewRecap] = useState('');
  const [newTakeaways, setNewTakeaways] = useState('');
  const [newReplayDuration, setNewReplayDuration] = useState('1h 30m');
  const [newContactName, setNewContactName] = useState('');
  const [newContactDesignation, setNewContactDesignation] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newEntryFeeType, setNewEntryFeeType] = useState<'free' | 'paid'>('free');
  const [newEntryFeeAmount, setNewEntryFeeAmount] = useState('₹200');

  // Sync with global event updates
  useEffect(() => {
    const handleEventsUpdate = () => {
      setAllEvents(getAllNewsEvents());
    };
    window.addEventListener(EVENTS_UPDATED_EVENT, handleEventsUpdate);
    return () => window.removeEventListener(EVENTS_UPDATED_EVENT, handleEventsUpdate);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Categorize events for this specific channel
  const categorized = useMemo(() => {
    return getEventsForChannel(channel, allEvents);
  }, [channel, allEvents]);

  // Filter events by tab and search
  const displayedEvents = useMemo(() => {
    let list: NewsEvent[] = [];
    if (filterTab === 'all') {
      list = categorized.all;
    } else if (filterTab === 'live') {
      list = categorized.live;
    } else if (filterTab === 'upcoming') {
      list = categorized.upcoming;
    } else if (filterTab === 'archive') {
      list = categorized.archive;
    }

    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        (ev.location && ev.location.toLowerCase().includes(q)) ||
        (ev.tags && ev.tags.some((t) => t.toLowerCase().includes(q)))
    );
  }, [categorized, filterTab, searchQuery]);

  const handleToggleReminder = (eventId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setReminders((prev) => {
      const exists = prev.includes(eventId);
      const next = exists ? prev.filter((id) => id !== eventId) : [...prev, eventId];
      try {
        localStorage.setItem('videx_event_reminders', JSON.stringify(next));
      } catch (err) {
        console.error(err);
      }
      if (!exists) {
        showToast('🔔 Reminder set! You will be notified before the event begins.');
      } else {
        showToast('Reminder removed.');
      }
      return next;
    });
  };



  const generateGoogleCalendarUrl = (event: NewsEvent) => {
    const cleanDate = (event.date || todayStr).replace(/-/g, '');
    const startTime = `${cleanDate}T100000Z`;
    const endTime = `${cleanDate}T120000Z`;
    const details = encodeURIComponent(
      `${event.description}\n\nBroadcaster: ${channel.name}\nLocation: ${event.location || 'Online Broadcast'}`
    );
    const location = encodeURIComponent(event.location || 'Videx News Broadcast');
    const text = encodeURIComponent(`[${channel.name}] ${event.title}`);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${startTime}/${endTime}&details=${details}&location=${location}`;
  };

  const handleExportChannelIcs = () => {
    if (categorized.all.length === 0) {
      showToast('No events available to export.');
      return;
    }

    const escapeIcsText = (str: string) => {
      if (!str) return '';
      return str.replace(/[\n\r]/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
    };

    let icsContent =
      'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Videx News//Channel Schedule//EN\nCALSCALE:GREGORIAN\nMETHOD:PUBLISH\n';

    categorized.all.forEach((ev) => {
      const cleanDate = ev.date ? ev.date.replace(/-/g, '') : '20260904';
      const dtstart = `${cleanDate}T100000Z`;
      const dtend = `${cleanDate}T120000Z`;
      const uid = `${ev.id}@videxnews.app`;
      const summary = escapeIcsText(`[${channel.name}] ${ev.title}`);
      const description = escapeIcsText(
        `${ev.description}\n\nChannel: ${channel.name}\nStatus: ${ev.status}`
      );
      const location = escapeIcsText(ev.location || `${channel.name} Official Broadcast`);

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
    link.download = `${channel.name.toLowerCase().replace(/\s+/g, '-')}-events.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`📅 Exported ${categorized.all.length} events for ${channel.name}!`);
  };

  const handlePlayEventVideo = (ev: NewsEvent) => {
    if (!onSelectVideo) return;
    // Find matching video or create fallback video object
    const foundVideo = channelVideos.find(
      (v) => v.id === ev.videoId || v.title.toLowerCase().includes(ev.title.toLowerCase().slice(0, 15))
    );
    if (foundVideo) {
      onSelectVideo(foundVideo);
    } else {
      const fallbackVideo: Video = {
        id: ev.videoId || `v-evt-${ev.id}`,
        title: ev.title,
        description: ev.description,
        thumbnailUrl: ev.posterUrl || channel.bannerUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1600&auto=format&fit=crop&q=80',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        duration: ev.replayDuration || '45:00',
        durationSeconds: 2700,
        views: '12.4K views',
        viewsCount: 12400,
        uploadedAt: ev.date,
        uploadTimestamp: ev.timestamp || Date.now(),
        channelId: channel.id,
        channelName: channel.name,
        channelHandle: channel.handle || `@${channel.name.toLowerCase().replace(/\s+/g, '')}`,
        channelAvatar: channel.avatar || '',
        channelSubscribers: channel.subscribers || '10K',
        channelVerified: Boolean(channel.verified),
        category: 'Events',
        likes: 1420,
        commentsCount: 24,
        tags: ev.tags,
      };
      onSelectVideo(fallbackVideo);
    }
  };

  const handleCreateEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate) {
      showToast('Event title and date are required.');
      return;
    }

    const agendaArray = newAgenda
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const takeawaysArray = newTakeaways
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const tagsArray = newTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const createdEvent: NewsEvent = {
      id: `evt-${channel.id}-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || `Official scheduled event broadcast by ${channel.name}.`,
      date: parseAnyDateToISO(newDate),
      time: newTime.trim() || '11:00 IST',
      endDate: newEndDate.trim() ? parseAnyDateToISO(newEndDate) : undefined,
      endTime: newEndTime.trim() || undefined,
      timestamp: new Date(`${parseAnyDateToISO(newDate)}T00:00:00Z`).getTime() || Date.now(),
      region: channel.locationInfo?.state || 'National',
      channelId: channel.id,
      channelName: channel.name,
      channelAvatar: channel.avatar,
      location: newLocation.trim() || `${channel.name} Media Pavilion`,
      status: newStatus,
      posterUrl: newPosterUrl.trim() || channel.bannerUrl || undefined,
      tags: tagsArray.length > 0 ? tagsArray : [channel.name, 'News Event'],
      agenda: agendaArray.length > 0 ? agendaArray : undefined,
      recapSummary: newStatus === 'archive' ? newRecap.trim() || undefined : undefined,
      keyTakeaways: newStatus === 'archive' && takeawaysArray.length > 0 ? takeawaysArray : undefined,
      replayDuration: newStatus === 'archive' ? newReplayDuration.trim() || '1h 20m' : undefined,
      contactName: newContactName.trim() || undefined,
      contactDesignation: newContactDesignation.trim() || undefined,
      contactNumber: newContactPhone.trim() || undefined,
      contactEmail: newContactEmail.trim() || undefined,
      entryFeeType: newEntryFeeType,
      entryFeeAmount: newEntryFeeType === 'paid' ? newEntryFeeAmount.trim() : undefined,
      isFeatured: true,
    };

    saveNewsEvent(createdEvent);
    setAllEvents(getAllNewsEvents());
    setIsAddModalOpen(false);
    showToast(`✅ Event "${createdEvent.title}" scheduled for ${channel.name}!`);

    // Reset form
    setNewTitle('');
    setNewDesc('');
    setNewAgenda('');
    setNewRecap('');
    setNewTakeaways('');
  };

  const handleDeleteEvent = (ev: NewsEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to remove the event "${ev.title}"?`)) {
      deleteNewsEvent(ev.id);
      setAllEvents(getAllNewsEvents());
      showToast(`Removed "${ev.title}".`);
      if (selectedEventModal?.id === ev.id) {
        setSelectedEventModal(null);
      }
    }
  };

  const formatEventDate = (dateStr: string) => {
    if (!dateStr) return '';
    const iso = parseAnyDateToISO(dateStr);
    const parts = iso.split('-');
    if (parts.length === 3) {
      const [year, month, day] = parts;
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mIndex = parseInt(month, 10) - 1;
      return `${parseInt(day, 10)} ${monthNames[mIndex] || month}, ${year}`;
    }
    return dateStr;
  };

  const getRelativeDaysNotice = (dateStr: string, status: string) => {
    if (status === 'live') return '🔴 Live Today';
    const iso = parseAnyDateToISO(dateStr);
    const eventTime = new Date(`${iso}T00:00:00Z`).getTime();
    const today = new Date(new Date().setHours(0, 0, 0, 0)).getTime();
    const diffDays = Math.round((eventTime - today) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays > 1) return `In ${diffDays} days`;
    if (diffDays === -1) return 'Yesterday';
    if (diffDays < -1) return `${Math.abs(diffDays)} days ago`;
    return '';
  };

  return (
    <div className="space-y-6" id={`channel-events-${channel.id}`}>
      {/* Toast alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-3 rounded-xl shadow-2xl border border-zinc-700 dark:border-zinc-200 text-sm font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Sparkles className="w-4 h-4 text-amber-400 dark:text-amber-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Controls & Category Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-red-600 dark:text-red-500" />
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
              {channel.name} Events Schedule
            </h2>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Explore live broadcasts, scheduled press summits, and full video archives for {channel.name}.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportChannelIcs}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Download iCalendar file (.ics)"
            id="btn-export-channel-ics"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export .ics</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            id="btn-schedule-channel-event"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Event</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs and Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setFilterTab('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              filterTab === 'all'
                ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-sm'
                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
            }`}
            id="btn-tab-all-events"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Events</span>
            <span className="ml-1 text-xs px-1.5 py-0.2 rounded-full bg-black/10 dark:bg-white/20">
              {categorized.all.length}
            </span>
          </button>

          <button
            onClick={() => setFilterTab('live')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              filterTab === 'live'
                ? 'bg-red-600 text-white shadow-sm'
                : 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/60'
            }`}
            id="btn-tab-live-events"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span>Live Broadcasts</span>
            <span className="ml-1 text-xs px-1.5 py-0.2 rounded-full bg-black/10 dark:bg-white/20">
              {categorized.live.length}
            </span>
          </button>

          <button
            onClick={() => setFilterTab('upcoming')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              filterTab === 'upcoming'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-950/60'
            }`}
            id="btn-tab-upcoming-events"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Upcoming Schedule</span>
            <span className="ml-1 text-xs px-1.5 py-0.2 rounded-full bg-black/10 dark:bg-white/20">
              {categorized.upcoming.length}
            </span>
          </button>

          <button
            onClick={() => setFilterTab('archive')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              filterTab === 'archive'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-950/60'
            }`}
            id="btn-tab-archive-events"
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Past Archives</span>
            <span className="ml-1 text-xs px-1.5 py-0.2 rounded-full bg-black/10 dark:bg-white/20">
              {categorized.archive.length}
            </span>
          </button>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder={`Search ${channel.name} events...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/60 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-red-500"
            id="input-search-channel-events"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Events List Display */}
      {displayedEvents.length === 0 ? (
        <div className="py-12 text-center rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-dashed border-zinc-200 dark:border-zinc-800 p-6">
          <div className="w-12 h-12 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400 mb-3">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200">
            No {filterTab !== 'all' ? filterTab : ''} events found for {channel.name}
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mt-1 mb-4">
            {searchQuery
              ? 'Try modifying your search keywords or clear filters.'
              : `There are currently no ${filterTab} events scheduled. You can schedule a new press event, live broadcast, or townhall briefing.`}
          </p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule New Event</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedEvents.map((ev) => {
            const isLive = isEventLive(ev);
            const isUpcoming = isEventUpcoming(ev);
            const isArchive = isEventArchive(ev);
            const hasReminder = reminders.includes(ev.id);
            const noticeBadge = getRelativeDaysNotice(ev.date, ev.status);

            return (
              <div
                key={ev.id}
                onClick={() => setSelectedEventModal(ev)}
                className={`group relative rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer shadow-sm hover:shadow-md ${
                  isLive
                    ? 'bg-gradient-to-b from-red-50/50 to-white dark:from-red-950/20 dark:to-zinc-900 border-red-300 dark:border-red-900/60 ring-1 ring-red-500/20'
                    : isUpcoming
                    ? 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-blue-300 dark:hover:border-blue-900/50'
                    : 'bg-zinc-50/70 dark:bg-zinc-900/80 border-zinc-200 dark:border-zinc-800/80'
                }`}
              >
                {/* Poster / Thumbnail Header */}
                <div className="relative aspect-video w-full bg-zinc-900 overflow-hidden">
                  <img
                    src={
                      ev.posterUrl ||
                      channel.bannerUrl ||
                      'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80'
                    }
                    alt={ev.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Status Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    {isLive && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold bg-red-600 text-white shadow-lg animate-pulse">
                        <Radio className="w-3 h-3 animate-spin" />
                        LIVE NOW
                      </span>
                    )}
                    {isUpcoming && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-600 text-white shadow-md">
                        <CalendarCheck className="w-3 h-3" />
                        UPCOMING
                      </span>
                    )}
                    {isArchive && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-600 text-white shadow-md">
                        <Archive className="w-3 h-3" />
                        RECORDED REPLAY
                      </span>
                    )}
                  </div>

                  {/* Relative notice badge or replay duration */}
                  <div className="absolute top-3 right-3 flex items-center gap-1">
                    {noticeBadge && (
                      <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-black/70 text-white backdrop-blur-md">
                        {noticeBadge}
                      </span>
                    )}
                    {isArchive && ev.replayDuration && (
                      <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-black/70 text-white backdrop-blur-md flex items-center gap-1">
                        <Clock className="w-3 h-3 text-purple-400" />
                        {ev.replayDuration}
                      </span>
                    )}
                  </div>

                  {/* Play / Action Overlay */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
                    <span className="font-semibold flex items-center gap-1.5 drop-shadow">
                      <Clock className="w-3.5 h-3.5 text-red-400" />
                      {formatEventDate(ev.date)} • {ev.time}
                    </span>

                    {(isLive || isArchive) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayEventVideo(ev);
                        }}
                        className="px-2.5 py-1 rounded-md text-xs font-bold bg-white text-zinc-900 hover:bg-zinc-100 flex items-center gap-1 shadow-md transition-colors"
                      >
                        <Play className="w-3 h-3 fill-current text-red-600" />
                        <span>{isLive ? 'Watch' : 'Replay'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Event Card Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <h3 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      {ev.description}
                    </p>

                    {/* Location Pin */}
                    {ev.location && (
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 truncate">
                        <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        <span className="truncate">{ev.location}</span>
                      </div>
                    )}

                    {/* Entry fee pill if paid/free */}
                    {ev.entryFeeType && (
                      <div className="flex items-center gap-2 pt-0.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold ${
                            ev.entryFeeType === 'paid'
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                              : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                          }`}
                        >
                          <Ticket className="w-3 h-3" />
                          {ev.entryFeeType === 'paid' ? `Entry: ${ev.entryFeeAmount || 'Paid'}` : 'Free Entry'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                    {/* Share / Calendar */}
                    <div className="flex items-center gap-1">


                      {isUpcoming && (
                        <>
                          <button
                            onClick={(e) => handleToggleReminder(ev.id, e)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              hasReminder
                                ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400'
                                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                            }`}
                            title={hasReminder ? 'Reminder active' : 'Set Reminder'}
                          >
                            {hasReminder ? (
                              <BellRing className="w-3.5 h-3.5 animate-bounce" />
                            ) : (
                              <Bell className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <a
                            href={generateGoogleCalendarUrl(ev)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                            title="Add to Google Calendar"
                          >
                            <CalendarCheck className="w-3.5 h-3.5" />
                          </a>
                        </>
                      )}
                    </div>

                    {/* View Details Button */}
                    <button
                      onClick={() => setSelectedEventModal(ev)}
                      className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>Details</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL: EVENT DETAILS & DEEP DIVE */}
      {selectedEventModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden my-8">
            {/* Header Banner */}
            <div className="relative aspect-21/9 w-full bg-zinc-900">
              <img
                src={
                  selectedEventModal.posterUrl ||
                  channel.bannerUrl ||
                  'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80'
                }
                alt={selectedEventModal.title}
                className="w-full h-full object-cover opacity-85"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

              <button
                onClick={() => setSelectedEventModal(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/60 hover:bg-black text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="absolute bottom-4 left-4 right-4 text-white">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  {selectedEventModal.status === 'live' && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-red-600 text-white animate-pulse">
                      🔴 LIVE BROADCAST
                    </span>
                  )}
                  {selectedEventModal.status === 'upcoming' && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white">
                      📅 SCHEDULED UPCOMING
                    </span>
                  )}
                  {selectedEventModal.status === 'archive' && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-600 text-white">
                      📼 ARCHIVED RECORDING
                    </span>
                  )}
                  <span className="text-xs bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-md font-semibold">
                    {formatEventDate(selectedEventModal.date)} • {selectedEventModal.time}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold line-clamp-2 leading-tight">
                  {selectedEventModal.title}
                </h2>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {selectedEventModal.description}
              </p>

              {/* Event Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-xs">
                {selectedEventModal.location && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100 block">Location</span>
                      <span className="text-zinc-600 dark:text-zinc-400">{selectedEventModal.location}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2">
                  <CalendarIcon className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100 block">Broadcast Date & Time</span>
                    <span className="text-zinc-600 dark:text-zinc-400">
                      {formatEventDate(selectedEventModal.date)} at {selectedEventModal.time}
                    </span>
                  </div>
                </div>

                {selectedEventModal.entryFeeType && (
                  <div className="flex items-start gap-2">
                    <Ticket className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100 block">Admission / Access</span>
                      <span className="text-zinc-600 dark:text-zinc-400 capitalize">
                        {selectedEventModal.entryFeeType === 'paid'
                          ? `Paid Ticket (${selectedEventModal.entryFeeAmount || 'See counter'})`
                          : 'Public / Free Access'}
                      </span>
                    </div>
                  </div>
                )}

                {selectedEventModal.contactName && (
                  <div className="flex items-start gap-2">
                    <User className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100 block">Organizer Contact</span>
                      <span className="text-zinc-600 dark:text-zinc-400">
                        {selectedEventModal.contactName}
                        {selectedEventModal.contactDesignation && ` (${selectedEventModal.contactDesignation})`}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Agenda List */}
              {selectedEventModal.agenda && selectedEventModal.agenda.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-500" />
                    <span>Event Agenda & Key Timings</span>
                  </h4>
                  <ul className="space-y-1.5">
                    {selectedEventModal.agenda.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300 p-2 rounded-lg bg-zinc-50 dark:bg-zinc-800/40"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Archive Recap & Key Takeaways */}
              {selectedEventModal.status === 'archive' && (
                <div className="space-y-3 p-4 rounded-xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/40">
                  {selectedEventModal.recapSummary && (
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wide block">
                        Broadcast Recap
                      </span>
                      <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                        {selectedEventModal.recapSummary}
                      </p>
                    </div>
                  )}

                  {selectedEventModal.keyTakeaways && selectedEventModal.keyTakeaways.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-purple-200/60 dark:border-purple-900/40">
                      <span className="text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wide block">
                        Key Takeaways & Decisions
                      </span>
                      <ul className="space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                        {selectedEventModal.keyTakeaways.map((point, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800/80 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                {selectedEventModal.status === 'upcoming' && (
                  <button
                    onClick={(e) => handleToggleReminder(selectedEventModal.id, e)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                      reminders.includes(selectedEventModal.id)
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200'
                        : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-600'
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>
                      {reminders.includes(selectedEventModal.id) ? 'Reminder Active' : 'Set Notification'}
                    </span>
                  </button>
                )}

                {selectedEventModal.status === 'upcoming' && (
                  <a
                    href={generateGoogleCalendarUrl(selectedEventModal)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors flex items-center gap-1.5"
                  >
                    <CalendarCheck className="w-3.5 h-3.5" />
                    <span>Add to Google Calendar</span>
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => handleDeleteEvent(selectedEventModal, e)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors flex items-center gap-1"
                  title="Delete event"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>

                {(selectedEventModal.status === 'live' || selectedEventModal.status === 'archive') && (
                  <button
                    onClick={() => {
                      handlePlayEventVideo(selectedEventModal);
                      setSelectedEventModal(null);
                    }}
                    className="px-4 py-1.5 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{selectedEventModal.status === 'live' ? 'Watch Stream Now' : 'Watch Full Recording'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SCHEDULE NEW EVENT FOR THIS CHANNEL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="relative w-full max-w-xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden my-8">
            <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-red-600" />
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                    Schedule Event for {channel.name}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Broadcasted under channel: <span className="font-semibold">{channel.name}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateEventSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Event Type / Status Selector */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Event Category / Status *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewStatus('live')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      newStatus === 'live'
                        ? 'bg-red-600 text-white border-red-600 shadow-sm'
                        : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>Live Stream</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewStatus('upcoming')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      newStatus === 'upcoming'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    <CalendarCheck className="w-3.5 h-3.5" />
                    <span>Upcoming</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewStatus('archive')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      newStatus === 'archive'
                        ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                        : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span>Archive / Past</span>
                  </button>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. District Annual Infrastructure & Revenue Review 2026"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:ring-1 focus:ring-red-500 focus:outline-none"
                />
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:ring-1 focus:ring-red-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Start Time *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 15:00 IST (09:30 UTC)"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:ring-1 focus:ring-red-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Location / Venue
                </label>
                <input
                  type="text"
                  placeholder="e.g. Collectorate Auditorium, Bhimavaram, West Godavari"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:ring-1 focus:ring-red-500 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Event Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Describe the key topics, speakers, and broadcast agenda..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:ring-1 focus:ring-red-500 focus:outline-none resize-none"
                />
              </div>

              {/* Agenda (1 per line) */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Agenda Items (1 per line)
                </label>
                <textarea
                  rows={3}
                  placeholder="10:00 - Opening Address&#10;11:15 - District Telemetry Review&#10;12:00 - Public Q&A Session"
                  value={newAgenda}
                  onChange={(e) => setNewAgenda(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:ring-1 focus:ring-red-500 focus:outline-none font-mono resize-none"
                />
              </div>

              {/* Archive Specific Fields */}
              {newStatus === 'archive' && (
                <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-purple-900 dark:text-purple-300 mb-1">
                      Recording Duration
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 1h 45m"
                      value={newReplayDuration}
                      onChange={(e) => setNewReplayDuration(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-xs bg-white dark:bg-zinc-800 border border-purple-200 dark:border-purple-700 text-zinc-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-purple-900 dark:text-purple-300 mb-1">
                      Broadcast Recap Summary
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Summary of findings and concluded action items..."
                      value={newRecap}
                      onChange={(e) => setNewRecap(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-xs bg-white dark:bg-zinc-800 border border-purple-200 dark:border-purple-700 text-zinc-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-purple-900 dark:text-purple-300 mb-1">
                      Key Takeaways (1 per line)
                    </label>
                    <textarea
                      rows={2}
                      placeholder="All canal lining completed&#10;Emergency hotline activated"
                      value={newTakeaways}
                      onChange={(e) => setNewTakeaways(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-xs bg-white dark:bg-zinc-800 border border-purple-200 dark:border-purple-700 text-zinc-900 dark:text-white font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Admission / Fees */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Entry Fee Type
                  </label>
                  <select
                    value={newEntryFeeType}
                    onChange={(e) => setNewEntryFeeType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white focus:ring-1 focus:ring-red-500"
                  >
                    <option value="free">Free / Public Access</option>
                    <option value="paid">Paid Ticket</option>
                  </select>
                </div>

                {newEntryFeeType === 'paid' && (
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                      Ticket Price
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ₹200 or $15"
                      value={newEntryFeeAmount}
                      onChange={(e) => setNewEntryFeeAmount(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                    />
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-colors cursor-pointer"
                >
                  Publish & Schedule Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
