import React, { useState, useEffect, useMemo } from 'react';
import { 
  Newspaper, 
  Save, 
  Trash2, 
  Sparkles, 
  Check, 
  Globe, 
  Eye, 
  Zap, 
  RefreshCw,
  Sliders,
  CheckCircle2,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Radio,
  Tv,
  Layers,
  Send,
  Clock,
  Flame,
  ArrowRight
} from 'lucide-react';
import { BreakingNewsItem, Channel, Video } from '../types';
import { INITIAL_CHANNELS } from '../data/mockData';

export const SOLID_TICKER_COLORS = [
  { id: 'red', name: 'Broadcast Red', hex: '#DC2626', bgClass: 'bg-red-600', borderClass: 'border-red-500' },
  { id: 'navy', name: 'Royal Navy Blue', hex: '#1E3A8A', bgClass: 'bg-blue-900', borderClass: 'border-blue-700' },
  { id: 'emerald', name: 'Emerald Green', hex: '#059669', bgClass: 'bg-emerald-600', borderClass: 'border-emerald-500' },
  { id: 'amber', name: 'Amber Gold', hex: '#D97706', bgClass: 'bg-amber-600', borderClass: 'border-amber-500' },
  { id: 'obsidian', name: 'Dark Obsidian', hex: '#09090B', bgClass: 'bg-zinc-950', borderClass: 'border-zinc-700' },
  { id: 'purple', name: 'Electric Purple', hex: '#7C3AED', bgClass: 'bg-purple-600', borderClass: 'border-purple-500' },
  { id: 'indigo', name: 'Deep Indigo', hex: '#3730A3', bgClass: 'bg-indigo-800', borderClass: 'border-indigo-600' },
  { id: 'maroon', name: 'Crimson Maroon', hex: '#991B1B', bgClass: 'bg-red-800', borderClass: 'border-red-700' },
  { id: 'teal', name: 'Teal Cyan', hex: '#0891B2', bgClass: 'bg-cyan-600', borderClass: 'border-cyan-500' },
  { id: 'charcoal', name: 'Charcoal Slate', hex: '#18181B', bgClass: 'bg-zinc-900', borderClass: 'border-zinc-700' },
  { id: 'orange', name: 'Vibrant Orange', hex: '#EA580C', bgClass: 'bg-orange-600', borderClass: 'border-orange-500' },
  { id: 'forest', name: 'Deep Forest', hex: '#064E3B', bgClass: 'bg-emerald-950', borderClass: 'border-emerald-800' },
  { id: 'midnight', name: 'Midnight Indigo', hex: '#312E81', bgClass: 'bg-indigo-950', borderClass: 'border-indigo-800' },
  { id: 'slate', name: 'Slate Blue', hex: '#475569', bgClass: 'bg-slate-600', borderClass: 'border-slate-500' },
  { id: 'rose', name: 'Dark Rose', hex: '#881337', bgClass: 'bg-rose-900', borderClass: 'border-rose-700' },
  { id: 'darkgreen', name: 'Forest Green', hex: '#14532D', bgClass: 'bg-green-900', borderClass: 'border-green-700' },
  { id: 'royalpurple', name: 'Royal Purple', hex: '#581C87', bgClass: 'bg-purple-900', borderClass: 'border-purple-700' },
  { id: 'burntorange', name: 'Burnt Orange', hex: '#9A3412', bgClass: 'bg-orange-900', borderClass: 'border-orange-700' },
  { id: 'darkcyan', name: 'Dark Cyan', hex: '#164E63', bgClass: 'bg-cyan-900', borderClass: 'border-cyan-700' },
  { id: 'steel', name: 'Steel Gray', hex: '#334155', bgClass: 'bg-slate-700', borderClass: 'border-slate-600' },
  { id: 'earth', name: 'Earth Brown', hex: '#451A03', bgClass: 'bg-orange-950', borderClass: 'border-orange-900' },
  { id: 'plum', name: 'Deep Plum', hex: '#4C1D95', bgClass: 'bg-violet-900', borderClass: 'border-violet-700' },
  { id: 'navynight', name: 'Navy Night', hex: '#172554', bgClass: 'bg-blue-950', borderClass: 'border-blue-900' },
  { id: 'olive', name: 'Dark Olive', hex: '#365314', bgClass: 'bg-lime-950', borderClass: 'border-lime-900' },
  { id: 'wine', name: 'Deep Wine', hex: '#701A75', bgClass: 'bg-fuchsia-900', borderClass: 'border-fuchsia-700' },
  { id: 'storm', name: 'Storm Gray', hex: '#1E293B', bgClass: 'bg-slate-800', borderClass: 'border-slate-700' },
  { id: 'brick', name: 'Brick Red', hex: '#7F1D1D', bgClass: 'bg-red-950', borderClass: 'border-red-900' },
  { id: 'ocean', name: 'Ocean Deep', hex: '#1E40AF', bgClass: 'bg-blue-800', borderClass: 'border-blue-600' },
  { id: 'moss', name: 'Moss Green', hex: '#3F6212', bgClass: 'bg-lime-900', borderClass: 'border-lime-700' },
  { id: 'black', name: 'Charcoal Black', hex: '#0F172A', bgClass: 'bg-slate-950', borderClass: 'border-slate-900' },
  { id: 'lime_blast', name: 'Lime Blast', hex: '#A3E635', bgClass: 'bg-lime-400', borderClass: 'border-lime-300' },
  { id: 'sky_high', name: 'Sky High', hex: '#38BDF8', bgClass: 'bg-sky-400', borderClass: 'border-sky-300' },
  { id: 'rose_petal', name: 'Rose Petal', hex: '#F472B6', bgClass: 'bg-pink-400', borderClass: 'border-pink-300' },
  { id: 'lemon_zest', name: 'Lemon Zest', hex: '#FDE047', bgClass: 'bg-yellow-300', borderClass: 'border-yellow-200' },
  { id: 'grape_soda', name: 'Grape Soda', hex: '#8B5CF6', bgClass: 'bg-violet-500', borderClass: 'border-violet-400' },
  { id: 'cherry_pop', name: 'Cherry Pop', hex: '#E11D48', bgClass: 'bg-rose-600', borderClass: 'border-rose-500' },
  { id: 'ocean_wave', name: 'Ocean Wave', hex: '#06B6D4', bgClass: 'bg-cyan-500', borderClass: 'border-cyan-400' },
  { id: 'jungle_leaf', name: 'Jungle Leaf', hex: '#15803D', bgClass: 'bg-green-700', borderClass: 'border-green-600' },
  { id: 'sand_stone', name: 'Sand Stone', hex: '#A8A29E', bgClass: 'bg-stone-400', borderClass: 'border-stone-300' },
  { id: 'copper_mine', name: 'Copper Mine', hex: '#B45309', bgClass: 'bg-amber-700', borderClass: 'border-amber-600' },
  { id: 'night_owl', name: 'Night Owl', hex: '#111827', bgClass: 'bg-gray-900', borderClass: 'border-gray-800' },
  { id: 'lavender_mist', name: 'Lavender Mist', hex: '#A78BFA', bgClass: 'bg-purple-400', borderClass: 'border-purple-300' },
  { id: 'mint_fresh', name: 'Mint Fresh', hex: '#4ADE80', bgClass: 'bg-emerald-400', borderClass: 'border-emerald-300' },
  { id: 'peach_fuzz', name: 'Peach Fuzz', hex: '#FB923C', bgClass: 'bg-orange-400', borderClass: 'border-orange-300' },
  { id: 'silver_shield', name: 'Silver Shield', hex: '#94A3B8', bgClass: 'bg-slate-400', borderClass: 'border-slate-300' },
  { id: 'ruby_red', name: 'Ruby Red', hex: '#9F1239', bgClass: 'bg-rose-800', borderClass: 'border-rose-700' },
  { id: 'emerald_deep', name: 'Emerald Deep', hex: '#065F46', bgClass: 'bg-emerald-800', borderClass: 'border-emerald-700' },
  { id: 'indigo_ink', name: 'Indigo Ink', hex: '#312E81', bgClass: 'bg-indigo-900', borderClass: 'border-indigo-800' },
  { id: 'coffee_bean', name: 'Coffee Bean', hex: '#271717', bgClass: 'bg-stone-900', borderClass: 'border-stone-800' },
  { id: 'carbon_fiber', name: 'Carbon Fiber', hex: '#262626', bgClass: 'bg-neutral-800', borderClass: 'border-neutral-700' },
  { id: 'electric_blue', name: 'Electric Blue', hex: '#2563EB', bgClass: 'bg-blue-600', borderClass: 'border-blue-500' },
  { id: 'sunshine', name: 'Sunshine Yellow', hex: '#FACC15', bgClass: 'bg-yellow-400', borderClass: 'border-yellow-300' },
  { id: 'deep_coral', name: 'Deep Coral', hex: '#F43F5E', bgClass: 'bg-rose-500', borderClass: 'border-rose-400' },
  { id: 'mystic_purple', name: 'Mystic Purple', hex: '#6D28D9', bgClass: 'bg-violet-700', borderClass: 'border-violet-600' },
  { id: 'aqua_fresh', name: 'Aqua Fresh', hex: '#2DD4BF', bgClass: 'bg-teal-400', borderClass: 'border-teal-300' },
  { id: 'bronze', name: 'Bronze Age', hex: '#92400E', bgClass: 'bg-amber-800', borderClass: 'border-amber-700' },
  { id: 'iron', name: 'Iron Gray', hex: '#3F3F46', bgClass: 'bg-zinc-700', borderClass: 'border-zinc-600' },
  { id: 'orchid', name: 'Orchid Petal', hex: '#D946EF', bgClass: 'bg-fuchsia-500', borderClass: 'border-fuchsia-400' },
  { id: 'midnight_sky', name: 'Midnight Sky', hex: '#1E1B4B', bgClass: 'bg-indigo-950', borderClass: 'border-indigo-900' },
  { id: 'neon_green', name: 'Neon Green', hex: '#22C55E', bgClass: 'bg-green-500', borderClass: 'border-green-400' },
];

export const getTodayAndTomorrowDistrictNews = (date: Date = new Date()): string[] => {
  const today = date;
  const tomorrow = new Date(date);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayShort = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const tomorrowShort = tomorrow.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return [
    `[TODAY LIVE (${todayShort})] [West Godavari - Tadepalligudem] Collectorate Review: Godavari basin telemetry reports 12,000 cusecs outflow; paddy procurement MSP centers opened`,
    `[TODAY LIVE (${todayShort})] [Visakhapatnam - Port Area] Maritime Logistics Corridor operational; container terminal turnaround clears automated milestone`,
    `[TODAY LIVE (${todayShort})] [Telangana - Hyderabad] Metro Rail Phase-2 network expansion connecting 14 municipal IT hubs commences passenger trial run`,
    `[TODAY LIVE (${todayShort})] [Andhra Pradesh - Amaravati] State Assembly passes landmark Clean Energy & Green Hydrogen Incentive Governance Policy`,
    `[TODAY LIVE (${todayShort})] [Krishna - Vijayawada] Prakasam Barrage automatic crest gate telemetry online; Kanaka Durga bypass flyover smart surveillance deployed`,
    `[TODAY LIVE (${todayShort})] [Guntur - Tenali] Agriculture Market Yard records record red chilli arrivals with direct UPI farmer settlements`,
    `[TODAY LIVE (${todayShort})] [Tirupati - Alipiri] TTD releases electronic darshan quota with biometric verification kiosks for pilgrimage season`,
    `[TODAY LIVE (${todayShort})] [Kurnool - Orvakal] Industrial Corridor green mega-park receives 3 new electronics manufacturing investment pacts`,
    `[TODAY LIVE (${todayShort})] [East Godavari - Rajahmundry] Historic Godavari Arch Bridge smart LED illumination & tourism corridor operational`,
    `[TODAY LIVE (${todayShort})] [Dr. B. R. Ambedkar Konaseema] Coconut & aquaculture farmer credit subsidies disbursed via direct bank transfer`,
    `[TOMORROW PREVIEW (${tomorrowShort})] [Ananthapuramu - Hindupur] Solar ultra-mega renewable park crosses 2,500 MW daily generation threshold`,
    `[TOMORROW PREVIEW (${tomorrowShort})] [Chittoor - Madanapalle] Asia's largest tomato market opens automated grading & climate-controlled storage hub`,
    `[TOMORROW PREVIEW (${tomorrowShort})] [NTR District - Jaggaiahpeta] Cement freight industrial rail link upgrades freight transit efficiency by 40%`,
    `[TOMORROW PREVIEW (${tomorrowShort})] [YSR Kadapa - Pulivendula] Integrated steel plant commissioning trial heats yield high-grade structural alloy`,
    `[TOMORROW PREVIEW (${tomorrowShort})] [Srikakulam - Bhavanapadu] Mulapeta seaport deep-draft berth construction achieves 70% physical completion`,
    `[TOMORROW PREVIEW (${tomorrowShort})] [Nellore - Krishnapatnam] Coastal aquaculture export inspection laboratory accredited for international shipments`,
    `[TOMORROW PREVIEW (${tomorrowShort})] [Vizianagaram - Bobbili] Rural skill training center graduates 500 local youth with digital technology certifications`,
    `[TOMORROW PREVIEW (${tomorrowShort})] [Anakapalli - Atchutapuram] Pharma SEZ effluent treatment & zero-liquid-discharge plant commissioned`,
    `[TOMORROW PREVIEW (${tomorrowShort})] [Kakinada - Deepwater Port] Maritime customs automated single-window cargo clearance operational round-the-clock`,
    `[TOMORROW PREVIEW (${tomorrowShort})] [Function Channel - Broadcast] Daily 24x7 community celebrations & civic bulletins streaming uninterrupted across all districts`
  ];
};

export const DEFAULT_20_NEWS_SAMPLES: string[] = getTodayAndTomorrowDistrictNews(new Date());

// Helper to format date YYYY-MM-DD
const formatDateToISO = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

interface BreakingNewsPageProps {
  channels?: Channel[];
  videos?: Video[];
  onNavigate?: (sec: any) => void;
}

export const BreakingNewsPage: React.FC<BreakingNewsPageProps> = ({ 
  channels = [], 
  videos = [], 
  onNavigate 
}) => {
  // Use passed channels or default regional channels list
  const allChannels = useMemo(() => {
    return (channels && channels.length > 0) ? channels : INITIAL_CHANNELS;
  }, [channels]);

  // Selected Calendar Date
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return localStorage.getItem('videx_channel_ticker_date') || formatDateToISO(new Date());
  });

  // Calendar View month/year state
  const [calendarViewDate, setCalendarViewDate] = useState<Date>(() => {
    const initial = localStorage.getItem('videx_channel_ticker_date');
    return initial ? new Date(initial) : new Date();
  });

  // Selected Channel Filter for local news inspection
  const [selectedChannelId, setSelectedChannelId] = useState<string>(() => {
    return localStorage.getItem('videx_target_channel_location_id') || 'all';
  });

  // Sync when changed elsewhere (e.g., My Videos Page)
  useEffect(() => {
    const handleLocationSync = (e: any) => {
      if (e?.detail?.channelId && e.detail.channelId !== selectedChannelId) {
        setSelectedChannelId(e.detail.channelId);
      }
    };
    window.addEventListener('videx_target_channel_location_changed', handleLocationSync);
    return () => window.removeEventListener('videx_target_channel_location_changed', handleLocationSync);
  }, [selectedChannelId]);

  // Date selection mode: 'both' (Today & Tomorrow), 'today', 'tomorrow'
  const [dateSelectionMode, setDateSelectionMode] = useState<'both' | 'today' | 'tomorrow'>('both');

  // Daily auto-dispatch to all channels enabled
  const [dailyAutoDispatch, setDailyAutoDispatch] = useState<boolean>(() => {
    return localStorage.getItem('videx_daily_ticker_auto_dispatch') !== 'false';
  });

  // 20 Breaking News Headlines
  const [newsInputs, setNewsInputs] = useState<string[]>(() => {
    try {
      const todayKey = formatDateToISO(new Date());
      const savedDate = localStorage.getItem('videx_channel_ticker_date');
      const savedDateFeed = localStorage.getItem(`videx_daily_channel_ticker_${savedDate || todayKey}`);
      if (savedDateFeed) {
        const parsed = JSON.parse(savedDateFeed);
        if (Array.isArray(parsed) && parsed.length === 20) return parsed;
      }

      const saved20_v3 = localStorage.getItem('videx_channel_breaking_news_20_v3');
      if (saved20_v3) {
        const parsed = JSON.parse(saved20_v3);
        if (Array.isArray(parsed) && parsed.length === 20) return parsed;
      }
    } catch (e) {}
    return DEFAULT_20_NEWS_SAMPLES;
  });

  const [selectedBgHex, setSelectedBgHex] = useState<string>(() => {
    return localStorage.getItem('videx_channel_ticker_bg_color') || '#DC2626';
  });

  const [tickerSpeed, setTickerSpeed] = useState<number>(() => {
    const saved = localStorage.getItem('videx_channel_ticker_speed');
    const val = saved ? parseInt(saved, 10) : 15;
    return val >= 15 && val <= 20 ? val : 15;
  });

  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [collectMessage, setCollectMessage] = useState<string>('');

  // Generate localized news headlines for the chosen date & channels (strictly Today & Tomorrow)
  const generateChannelNewsForDate = (
    targetDate: string, 
    filterChannelId: string = 'all', 
    mode: 'both' | 'today' | 'tomorrow' = 'both'
  ): string[] => {
    const todayObj = new Date();
    const tomorrowObj = new Date();
    tomorrowObj.setDate(tomorrowObj.getDate() + 1);

    const todayShort = todayObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const tomorrowShort = tomorrowObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    // Filter relevant channels
    const targetChannels = filterChannelId === 'all'
      ? allChannels.filter(c => c.id !== 'ch-function' || allChannels.length <= 2)
      : allChannels.filter(c => c.id === filterChannelId);

    const headlines: string[] = [];

    // Localized topic templates mapped to district channels
    const locationTemplates: Record<string, string[]> = {
      'West Godavari': [
        `[West Godavari - Tadepalligudem] Collectorate Review: Godavari basin telemetry reports safe water release; kharif procurement MSP centers operational`,
        `[West Godavari - Bhimavaram] Aqua export hub announces automated cold chain protocol and ice manufacturing subsidy for local farmers`,
      ],
      'Visakhapatnam': [
        `[Visakhapatnam - Port City] Maritime Logistics Corridor logs record cargo clearance; green hydrogen bunkering trial begins`,
        `[Visakhapatnam - Beach Road] Tourism Authority completes smart city promenade lighting and emergency seawall reinforcement`,
      ],
      'Telangana State News': [
        `[Telangana - Hyderabad] IT Corridor metro rail link reports 99.8% on-time frequency; public transport contactless ticketing expanded`,
        `[Telangana - Warangal] Mega textile park signs export partnership with 4 global apparel brands`,
      ],
      'Andhra Pradesh State News': [
        `[Andhra Pradesh - Amaravati] Secretariat announces comprehensive state development review; 100% digital citizen grievance redressal targets verified`,
        `[Andhra Pradesh - State-Wide] High-speed fiber network connectivity extended to 1,200 rural gram panchayat offices`,
      ],
      'Krishna District News': [
        `[Krishna - Vijayawada] Prakasam Barrage telemetry records safe outflow; flood management team issues daily water advisory`,
        `[Krishna - Machilipatnam] Deep-sea fishing harbor breakwater construction achieves 85% completion`,
      ],
      'Guntur District News': [
        `[Guntur - City Center] Asia's largest Mirchi Yard records 80,000 bags traded with real-time electronic price displays`,
        `[Guntur - Mangalagiri] Handloom weavers cooperative digital storefront registers 4,000 orders nationwide`,
      ],
      'Tirupati District News': [
        `[Tirupati - Alipiri] TTD releases electronic pilgrim quota; AI face-recognition queue management reduces wait times by 45 minutes`,
        `[Tirupati - Sri City] Industrial electronics cluster unveils 2 new smartphone component assembly lines`,
      ],
      'Kurnool District News': [
        `[Kurnool - Orvakal] Ultra-mega solar & wind hybrid renewable energy facility generates record peak power`,
        `[Kurnool - City] Tungabhadra riverfront beautification and smart pedestrian plaza open for public`,
      ],
      'East Godavari District News': [
        `[East Godavari - Rajahmundry] Historic Godavari Arch Bridge illumination and laser heritage presentation operational`,
        `[East Godavari - Kadiyam] Asia's premier horticulture nurseries dispatch 500,000 saplings for national green highway drive`,
      ],
      'Kakinada District News': [
        `[Kakinada - Deepwater Port] Single-window maritime customs portal facilitates 24-hour container clearance`,
        `[Kakinada - Hope Island] Eco-tourism marine nature reserve introduces solar electric passenger ferries`,
      ],
      'NTR District News': [
        `[NTR - Vijayawada Metro] City municipal corporation completes smart drainage overhaul ahead of monsoon review`,
      ],
      'Dr. B. R. Ambedkar Konaseema': [
        `[Konaseema - Amalapuram] Coconut and coir cluster value-addition center inaugurates automated fiber processing unit`,
      ],
      'Eluru District News': [
        `[Eluru - Kolleru Lake] Migratory bird sanctuary telemetry camera array operational; eco-patrol guards deployed`,
      ],
      'Chittoor District News': [
        `[Chittoor - Madanapalle] Horticulture mandi opens automated cold storage facility; direct farm-to-table logistics live`,
      ],
      'Ananthapuramu District News': [
        `[Ananthapuramu - Penukonda] Auto manufacturing industrial hub rolls out 10,000th electric commercial vehicle`,
      ],
      'YSR Kadapa District News': [
        `[YSR Kadapa - Jammalamadugu] Modern integrated steel manufacturing plant commissioning trial begins`,
      ],
      'Nellore District News': [
        `[Nellore - Krishnapatnam] Thermal power station achieves zero-coal-dust environmental benchmark`,
      ],
      'Srikakulam District News': [
        `[Srikakulam - Mulapeta] Seaport port approach multi-lane expressway construction reaches finishing stage`,
      ],
    };

    // Helper to add news
    const addNews = (dateStr: string, channel: any, isPreview: boolean) => {
      const templates = locationTemplates[channel.name] || [];
      const template = isPreview ? (templates[1] || templates[0]) : templates[0];
      headlines.push(`[${dateStr}] ${template || 'Real-time localized civic updates operational'}`);
    };

    // Populate Based on Mode
    targetChannels.forEach(channel => {
      if (mode === 'both' || mode === 'today') {
        addNews(`TODAY LIVE (${todayShort})`, channel, false);
      }
      if (mode === 'both' || mode === 'tomorrow') {
        addNews(`TOMORROW PREVIEW (${tomorrowShort})`, channel, true);
      }
    });

    return headlines.slice(0, 20); // Return up to 20 relevant headlines
  };

  // Collect Local News for the current selected date mode (Today / Tomorrow / Both)
  const handleCollectLocalNews = () => {
    const collected = generateChannelNewsForDate(selectedDate, selectedChannelId, dateSelectionMode);
    setNewsInputs(collected);
    
    // Save to daily history
    try {
      localStorage.setItem(`videx_daily_channel_ticker_${selectedDate}`, JSON.stringify(collected));
      localStorage.setItem('videx_channel_breaking_news_20_v3', JSON.stringify(collected));
      localStorage.setItem('videx_channel_ticker_date', selectedDate);
    } catch (e) {}

    const channelLabel = selectedChannelId === 'all' ? 'all 26 local channels' : (allChannels.find(c => c.id === selectedChannelId)?.name || 'selected channel');
    const modeLabel = dateSelectionMode === 'both' ? 'Today & Tomorrow' : dateSelectionMode === 'tomorrow' ? 'Tomorrow only' : 'Today only';
    setCollectMessage(`✓ Collected 20 location headlines from ${channelLabel} (${modeLabel})! Click "Broadcast to Ticker" to stream live.`);
    setTimeout(() => setCollectMessage(''), 5000);
  };

  // Save and Broadcast to Live Ticker (strictly Today & Tomorrow)
  const handleSaveAndBroadcast = () => {
    try {
      // Ensure all items are properly tagged for Today or Tomorrow
      const sanitized = newsInputs
        .filter(item => item.trim().length > 0)
        .map(text => {
          const lower = text.toLowerCase();
          if (!lower.includes('today') && !lower.includes('tomorrow')) {
            return `[TODAY LIVE] ${text}`;
          }
          return text;
        });

      localStorage.setItem('videx_channel_breaking_news_20_v3', JSON.stringify(sanitized));
      localStorage.setItem('videx_channel_ticker_bg_color', selectedBgHex);
      localStorage.setItem('videx_channel_ticker_speed', String(tickerSpeed));
      localStorage.setItem('videx_channel_ticker_date', selectedDate);
      localStorage.setItem(`videx_daily_channel_ticker_${selectedDate}`, JSON.stringify(sanitized));
      localStorage.setItem('videx_daily_ticker_auto_dispatch', String(dailyAutoDispatch));

      // Global app settings sync
      const stored = localStorage.getItem('videx_global_app_settings');
      const parsed = stored ? JSON.parse(stored) : {};
      parsed.customAnnouncements = sanitized.map((text, i) => ({
        id: `daily-ticker-${selectedDate}-${i}`,
        headline: text,
        timestamp: selectedDate,
        urgency: 'breaking'
      }));
      localStorage.setItem('videx_global_app_settings', JSON.stringify(parsed));

      // Dispatch event to update BreakingNewsTicker live everywhere
      window.dispatchEvent(new CustomEvent('videx_channel_ticker_updated', {
        detail: {
          items: sanitized,
          bgColor: selectedBgHex,
          speed: tickerSpeed,
          date: selectedDate,
        }
      }));

      window.dispatchEvent(new CustomEvent('videx_global_settings_changed', { detail: parsed }));

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (e) {
      console.error(e);
    }
  };

  // Switch Date Quick Handlers
  const handleSetTodayAndTomorrow = () => {
    const today = formatDateToISO(new Date());
    setSelectedDate(today);
    setDateSelectionMode('both');
    setCalendarViewDate(new Date());
  };

  const handleSetToday = () => {
    const today = formatDateToISO(new Date());
    setSelectedDate(today);
    setDateSelectionMode('today');
    setCalendarViewDate(new Date());
  };

  const handleSetTomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const tom = formatDateToISO(d);
    setSelectedDate(tom);
    setDateSelectionMode('tomorrow');
    setCalendarViewDate(d);
  };

  // Calendar Day Click
  const handleSelectCalendarDay = (day: number) => {
    const y = calendarViewDate.getFullYear();
    const m = calendarViewDate.getMonth();
    const target = new Date(y, m, day);
    const iso = formatDateToISO(target);
    setSelectedDate(iso);

    const todayISO = formatDateToISO(new Date());
    const tomorrowISO = formatDateToISO(new Date(Date.now() + 86400000));
    if (iso === todayISO) {
      setDateSelectionMode('today');
    } else if (iso === tomorrowISO) {
      setDateSelectionMode('tomorrow');
    } else {
      setDateSelectionMode('both');
    }
  };

  // Calendar navigation
  const handlePrevMonth = () => {
    const prev = new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() - 1, 1);
    setCalendarViewDate(prev);
  };

  const handleNextMonth = () => {
    const next = new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + 1, 1);
    setCalendarViewDate(next);
  };

  // Calendar Days generator
  const calendarMatrix = useMemo(() => {
    const y = calendarViewDate.getFullYear();
    const m = calendarViewDate.getMonth();
    const firstDay = new Date(y, m, 1).getDay(); // 0 is Sunday
    const daysInMonth = new Date(y, m + 1, 0).getDate();

    const blanks = Array.from({ length: firstDay }, (_, i) => null);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    return { blanks, days, monthName: calendarViewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) };
  }, [calendarViewDate]);

  const activeCount = newsInputs.filter(item => item.trim().length > 0).length;
  const isDateToday = selectedDate === formatDateToISO(new Date());

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6 select-none animate-in fade-in duration-500">
      {/* Top Header Dashboard */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center text-white shadow-lg shadow-red-600/30 shrink-0">
            <Newspaper className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-black text-white tracking-tight">Breaking News Desk</h1>
              <span className="px-2 py-0.5 rounded-full bg-red-950 text-red-400 border border-red-800 text-[10px] font-mono font-bold">
                LIVE TICKER
              </span>
              <span className="px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800 text-[10px] font-mono font-bold">
                TODAY & TOMORROW ONLY
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Videx News Ticker broadcasts strictly Today and Tomorrow news across all 26 district channels.
            </p>
          </div>
        </div>



        <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto">
          <button
            type="button"
            onClick={handleCollectLocalNews}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-bold text-xs transition-all flex items-center gap-2 cursor-pointer active:scale-95 shadow-sm"
            title="Auto-collect local location news for selected date"
          >
            <RefreshCw className="w-4 h-4 text-red-400" />
            <span>Collect Local News</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAndBroadcast}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer shadow-lg active:scale-95 ${
              saveSuccess 
                ? 'bg-emerald-600 text-white shadow-emerald-600/30' 
                : 'bg-red-600 hover:bg-red-500 text-white shadow-red-600/30'
            }`}
          >
            {saveSuccess ? <CheckCircle2 className="w-4 h-4" /> : <Radio className="w-4 h-4 animate-pulse" />}
            <span>{saveSuccess ? 'Broadcast Live to Ticker!' : 'Broadcast to Live Ticker'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Alert */}
      {(collectMessage || saveSuccess) && (
        <div className="p-3.5 rounded-2xl bg-emerald-950/70 border border-emerald-800 text-emerald-200 text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{collectMessage || `Live ticker updated with ${activeCount} headlines for ${selectedDate}! Streaming strictly Today & Tomorrow live across all channel headers and video players.`}</span>
        </div>
      )}

      {/* SECTION 1: CALENDAR & LOCAL CHANNEL LOCATION SELECTOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Calendar Widget */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-red-500" />
              <h2 className="text-sm font-bold text-white tracking-wide">Fix Calendar Date</h2>
            </div>
            
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleSetTodayAndTomorrow}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1 ${
                  dateSelectionMode === 'both' ? 'bg-gradient-to-r from-red-600 to-indigo-600 text-white shadow-xs' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
                title="Broadcast Today & Tomorrow headlines combined"
              >
                <Sparkles className="w-2.5 h-2.5 text-amber-300" />
                <span>Today & Tomorrow</span>
              </button>
              <button
                type="button"
                onClick={handleSetToday}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                  dateSelectionMode === 'today' ? 'bg-red-600 text-white shadow-xs' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={handleSetTomorrow}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                  dateSelectionMode === 'tomorrow' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
              >
                Tomorrow
              </button>
            </div>
          </div>

          {/* Month / Year header with arrows */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white">{calendarMatrix.monthName}</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Calendar Days Matrix */}
          <div className="space-y-1">
            <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-500 uppercase pb-1">
              <span>Su</span>
              <span>Mo</span>
              <span>Tu</span>
              <span>We</span>
              <span>Th</span>
              <span>Fr</span>
              <span>Sa</span>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {calendarMatrix.blanks.map((_, i) => (
                <div key={`blank-${i}`} className="aspect-square" />
              ))}

              {calendarMatrix.days.map((day) => {
                const y = calendarViewDate.getFullYear();
                const m = calendarViewDate.getMonth();
                const thisDateStr = formatDateToISO(new Date(y, m, day));
                const isSelected = selectedDate === thisDateStr;
                const isToday = thisDateStr === formatDateToISO(new Date());
                const isTomorrow = thisDateStr === formatDateToISO(new Date(Date.now() + 86400000));

                return (
                  <button
                    key={`day-${day}`}
                    type="button"
                    onClick={() => handleSelectCalendarDay(day)}
                    className={`aspect-square rounded-xl text-xs font-bold flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                      isSelected
                        ? 'bg-red-600 text-white shadow-md shadow-red-600/30 scale-105'
                        : isToday
                        ? 'bg-slate-800 text-red-400 border border-red-500/50 hover:bg-slate-700'
                        : isTomorrow
                        ? 'bg-slate-800 text-indigo-400 border border-indigo-500/50 hover:bg-slate-700'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <span>{day}</span>
                    {isToday && !isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 absolute bottom-1" title="Today" />
                    )}
                    {isTomorrow && !isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 absolute bottom-1" title="Tomorrow" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Indicator & Policy Note */}
          <div className="pt-2 border-t border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs">
                <span className="text-slate-400">Selected Date: </span>
                <span className="font-mono font-bold text-white">{selectedDate}</span>
                {selectedDate === formatDateToISO(new Date()) && (
                  <span className="ml-1 text-[10px] text-red-400 font-bold">(Today)</span>
                )}
                {selectedDate === formatDateToISO(new Date(Date.now() + 86400000)) && (
                  <span className="ml-1 text-[10px] text-indigo-400 font-bold">(Tomorrow)</span>
                )}
              </div>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedDate(e.target.value);
                    setCalendarViewDate(new Date(e.target.value));
                  }
                }}
                className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-200 outline-none focus:border-red-500 cursor-pointer"
              />
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              ★ Ticker policy: Always streams <strong className="text-amber-300">Today and Tomorrow only</strong>. All 26 district locations update continuously.
            </p>
          </div>
        </div>

        {/* Local Channels Location Controller */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-lg space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <h2 className="text-sm font-bold text-white tracking-wide">
                  Local Channel Location Dispatcher
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-mono font-bold">
                26 DISTRICTS ACTIVE
              </span>
            </div>

            {/* Filter by Channel Location */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>Select Target Channel Location:</span>
                <span className="text-[11px] text-slate-500">
                  {selectedChannelId === 'all' ? 'All Channels (Aggregated Broadcast)' : 'Single District Channel'}
                </span>
              </label>

              <select
                value={selectedChannelId}
                onChange={(e) => setSelectedChannelId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-red-500 cursor-pointer"
              >
                <option value="all">★ All Local Channels & Districts (Full Broadcast Ticker)</option>
                {allChannels.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.locationInfo?.district ? `— ${c.locationInfo.district}, ${c.locationInfo.state || ''}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Daily logic for all channels */}
            <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold text-white">Daily Automatic Broadcast Logic</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDailyAutoDispatch(!dailyAutoDispatch)}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold transition cursor-pointer ${
                    dailyAutoDispatch
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {dailyAutoDispatch ? 'ENABLED (Every Day)' : 'MANUAL'}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                When active, every day Videx auto-collects location updates for 26 district channels and updates the live ticker stream for each channel location.
              </p>
            </div>
          </div>

          {/* Quick Collect Action Bar */}
          <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-400">
              Target Date: <strong className="text-white">{selectedDate}</strong>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleCollectLocalNews}
                className="flex-1 sm:flex-none px-4 py-2 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Collect News for {selectedDate}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: LIVE TICKER PREVIEW */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-blue-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              Live Ticker Preview ({selectedDate})
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Speed: <strong>{tickerSpeed}s</strong></span>
            <span>•</span>
            <span className="text-emerald-400 font-bold">{activeCount} Headlines Active</span>
          </div>
        </div>

        {/* Animated Marquee Preview Frame */}
        <div 
          className="w-full h-11 rounded-2xl overflow-hidden flex items-center px-3.5 border border-white/10 shadow-inner relative"
          style={{ backgroundColor: selectedBgHex }}
        >
          <div className="px-2.5 py-0.5 rounded-lg bg-red-600 text-white text-[9px] font-black uppercase tracking-wider shrink-0 flex items-center gap-1 shadow-xs">
            <Radio className="w-2.5 h-2.5 animate-pulse" />
            <span>BREAKING</span>
          </div>

          <div className="px-2 py-0.5 rounded bg-black/40 text-white text-[9px] font-mono font-bold shrink-0 ml-2">
            {selectedDate}
          </div>

          <div className="flex-1 overflow-hidden ml-3 text-white text-xs font-semibold truncate">
            {newsInputs.find(i => i.trim()) || "No headlines collected. Click 'Collect Local News' above."}
          </div>
        </div>
      </div>

      {/* SECTION 3: EDITABLE 20 TICKER HEADLINE SLOTS & STYLING */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Color Palette & Speed Settings */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-lg space-y-4">
            <h2 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-red-500" />
              <span>Ticker Background (60 Colors)</span>
            </h2>
            
            <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-2 max-h-56 overflow-y-auto no-scrollbar p-1">
              {SOLID_TICKER_COLORS.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setSelectedBgHex(color.hex)}
                  className={`w-full aspect-square rounded-lg border-2 transition-all cursor-pointer ${
                    selectedBgHex === color.hex ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                />
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-300">Scroll Speed</span>
                <span className="font-mono text-red-400 font-bold">{tickerSpeed} seconds</span>
              </div>
              <input 
                type="range" min="15" max="20" step="1" 
                value={tickerSpeed} 
                onChange={(e) => setTickerSpeed(parseInt(e.target.value, 10))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-600"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-bold mt-1">
                <span>Fast (15s)</span>
                <span>Normal (18s)</span>
                <span>Slow (20s)</span>
              </div>
            </div>
          </div>
        </div>

        {/* 20 Headline Input Slots */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              20 Headline Slots for {selectedDate}
            </h2>
            <div className="flex items-center gap-2">
              <button 
                type="button"
                onClick={() => setNewsInputs(new Array(20).fill(''))} 
                className="text-xs text-red-400 hover:text-red-300 font-bold cursor-pointer"
              >
                Clear All
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 max-h-[600px] overflow-y-auto pr-1">
            {newsInputs.map((val, idx) => (
              <div key={idx} className="relative group">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-slate-500 group-focus-within:text-red-400 transition-colors">
                  #{idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                </div>
                <input
                  type="text"
                  value={val}
                  onChange={(e) => {
                    const next = [...newsInputs];
                    next[idx] = e.target.value;
                    setNewsInputs(next);
                  }}
                  placeholder={`[Location Channel] Headline #${idx + 1} for ${selectedDate}...`}
                  className="w-full pl-10 pr-9 py-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 focus:border-red-500 rounded-xl text-xs text-slate-100 placeholder-slate-600 outline-none transition-all shadow-sm focus:ring-1 focus:ring-red-500"
                />
                {val.trim() && (
                  <button 
                    type="button"
                    onClick={() => {
                      const next = [...newsInputs];
                      next[idx] = '';
                      setNewsInputs(next);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Clear slot"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Bottom Broadcast CTA */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Ready to broadcast {activeCount} headlines for {selectedDate}
            </span>
            <button
              type="button"
              onClick={handleSaveAndBroadcast}
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md shadow-red-600/30 transition flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Broadcast to Live Ticker</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
