import React, { useState } from 'react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import {
  AlertTriangle,
  AlertOctagon,
  ShieldAlert,
  PhoneCall,
  CheckCircle2,
  Info,
  Share2,
  Copy,
  Check,
  MapPin,
  SlidersHorizontal,
  ArrowLeft,
  Radio,
  LifeBuoy,
  CloudLightning,
  Droplets,
  Wind,
  Flame,
  ChevronDown,
  ChevronUp,
  Bell,
  Play,
  Clock,
} from 'lucide-react';
import { GlobalAppSettings, Video, Channel } from '../types';

interface EmergencyAlertsPageProps {
  globalSettings: GlobalAppSettings;
  videos: Video[];
  channels: Channel[];
  currentUserRole?: string;
  onNavigate: (section: string) => void;
  onSelectVideo?: (video: Video) => void;
  onSelectChannel?: (channelId: string) => void;
  onOpenShare?: (item: any) => void;
}

interface AlertItem {
  id: string;
  title: string;
  message: string;
  severity: 'critical' | 'warning' | 'info';
  category: 'flood' | 'weather' | 'civic' | 'health' | 'fire';
  region: string;
  issuedAt: string;
  authority: string;
  instructions: string[];
  helpline?: string;
}

const STATIC_EMERGENCY_ALERTS: AlertItem[] = [
  {
    id: 'alert-godavari-flood',
    title: 'Severe Inundation & River Level Warning: Godavari Basin',
    message: 'Second warning level surpassed at Bhadrachalam and Dowleswaram Barrage. Low-lying catchment villages in Bhadradri Kothagudem, Mulugu, and East Godavari face waterlogging. NDRF and SDRF teams deployed for boat rescue and relief camp operations.',
    severity: 'critical',
    category: 'flood',
    region: 'Bhadradri Kothagudem & Godavari Catchment',
    issuedAt: 'Updated 20 mins ago',
    authority: 'Central Water Commission & State Disaster Management Authority (SDMA)',
    instructions: [
      'Avoid traveling along riverside embankments and submerged culverts.',
      'Residents in low-lying zones must relocate to designated higher-ground rehabilitation centers.',
      'Boil drinking water before consumption to prevent waterborne infections.',
      'Call emergency control room at 08744-241950 for boat rescue assistance.'
    ],
    helpline: '1070'
  },
  {
    id: 'alert-imd-heavy-rain',
    title: 'IMD Red Alert: Intense Downpours & Thunderstorms',
    message: 'India Meteorological Department issues Orange-to-Red alert for Adilabad, Nirmal, Nizamabad, and northern districts with localized cloudburst risks, gusty winds reaching 45-55 km/h, and lightning.',
    severity: 'critical',
    category: 'weather',
    region: 'Northern Telangana & Hyderabad Metro Outskirts',
    issuedAt: 'Updated 45 mins ago',
    authority: 'India Meteorological Department (IMD) Hyderabad',
    instructions: [
      'Remain indoors during active thunderstorm activity and keep electronic devices disconnected.',
      'Do not take shelter under trees, tin sheds, or near high-tension electrical poles.',
      'Motorists should exercise extreme caution on highways due to reduced visibility.'
    ],
    helpline: '112'
  },
  {
    id: 'alert-ghmc-waterlogging',
    title: 'GHMC Urban Inundation & Sump Clearance Directive',
    message: 'Disaster Response Force (DRF) teams on 24/7 standby in Hyderabad and Secunderabad. High-powered pump sets stationed across 140 critical waterlogging junctions including Tolichowki, Moosarambagh causeway, and Malakpet ROB.',
    severity: 'warning',
    category: 'civic',
    region: 'Hyderabad & Cyberabad Municipal Limits',
    issuedAt: 'Updated 2 hours ago',
    authority: 'GHMC Enforcement, Vigilance & Disaster Management (EV&DM)',
    instructions: [
      'Avoid parking vehicles near storm water drains and basement ramps prone to flash inflows.',
      'Report fallen tree branches or water stagnations to the GHMC Monsoon Control Cell.',
      'Follow police advisories regarding traffic diversions across Musi River bridges.'
    ],
    helpline: '040-21111111'
  },
  {
    id: 'alert-electricity-safety',
    title: 'Monsoon Electrical Safety Advisory: TSSPDCL',
    message: 'Citizens are cautioned regarding snapped power lines, submerged distribution transformers, and wet utility poles. TSSPDCL 1912 rapid response vans deployed across all circles.',
    severity: 'warning',
    category: 'civic',
    region: 'Statewide',
    issuedAt: 'Updated 4 hours ago',
    authority: 'Telangana State Southern Power Distribution Co.',
    instructions: [
      'Never touch fallen cables or stay within 10 meters of snapped transmission lines.',
      'Switch off main breakers if water enters living quarters.',
      'Report sparks or tilted electric poles directly via toll-free 1912.'
    ],
    helpline: '1912'
  },
  {
    id: 'alert-health-vector',
    title: 'Health Directorate Advisory: Seasonal Fevers & Water Safety',
    message: 'Public Health Department deploys mobile medical units to flood-affected habitations. Free ORS packets, halogen tablets, and fever screening clinics operational at all primary health centers.',
    severity: 'info',
    category: 'health',
    region: 'Rural & Tribal Agency Areas',
    issuedAt: 'Issued Today, 08:00 AM',
    authority: 'Directorate of Public Health & Family Welfare',
    instructions: [
      'Use mosquito nets and eliminate stagnant water around air coolers and discarded containers.',
      'Visit your nearest Basti Dawakhana / PHC immediately upon experiencing high fever or chills.'
    ],
    helpline: '104'
  }
];

const EMERGENCY_HELPLINES = [
  { name: 'National Emergency Universal', number: '112', desc: 'Police, Fire, Ambulance integrated single number' },
  { name: 'State Disaster Response (SDMA)', number: '1070', desc: 'Cyclone, flood rescue & rehabilitation control' },
  { name: 'Emergency Medical Ambulance', number: '108', desc: '24/7 Paramedic and life-support response' },
  { name: 'Police Emergency Response', number: '100', desc: 'Immediate civil safety & law enforcement' },
  { name: 'Fire & Emergency Services', number: '101', desc: 'Fire hazard, industrial & trapped rescue' },
  { name: 'GHMC Disaster Helpline', number: '040-21111111', desc: 'Monsoon waterlogging & tree fall response' },
  { name: 'TSSPDCL Power Emergency', number: '1912', desc: 'Snapped cables, transformer & shock hazards' },
  { name: 'Medical Advisory Line', number: '104', desc: 'Fever helpline, medical consultation & triage' },
  { name: 'Women Safety & Helpline', number: '181', desc: 'Emergency response for women in distress' },
  { name: 'Child Emergency Support', number: '1098', desc: 'Child welfare and immediate rescue services' },
];

export const EmergencyAlertsPage: React.FC<EmergencyAlertsPageProps> = ({
  globalSettings,
  videos,
  currentUserRole,
  onNavigate,
  onSelectVideo,
  onOpenShare,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'critical' | 'warning' | 'flood' | 'weather' | 'civic'>('all');
  const [copiedHelpline, setCopiedHelpline] = useState<string | null>(null);
  const [copiedAlertId, setCopiedAlertId] = useState<string | null>(null);
  const [expandedAlerts, setExpandedAlerts] = useState<Record<string, boolean>>({
    'live-banner-alert': true,
    'alert-godavari-flood': true,
  });

  const toggleExpand = (id: string) => {
    setExpandedAlerts(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (text: string, id: string, isHelpline = false) => {
    navigator.clipboard.writeText(text);
    if (isHelpline) {
      setCopiedHelpline(id);
      setTimeout(() => setCopiedHelpline(null), 2500);
    } else {
      setCopiedAlertId(id);
      setTimeout(() => setCopiedAlertId(null), 2500);
    }
  };

  // Combine live broadcast alert if enabled with static alerts
  const allAlerts: AlertItem[] = [
    ...(globalSettings.emergencyAlertEnabled
      ? [
          {
            id: 'live-banner-alert',
            title: 'Active State Emergency Broadcast Advisory',
            message: globalSettings.emergencyAlertMessage,
            severity: globalSettings.emergencyAlertSeverity || 'critical',
            category: 'weather' as const,
            region: 'Telangana & Andhra Pradesh State Region',
            issuedAt: 'Broadcasting in Real-time',
            authority: 'Videx News Chief Operations & State Emergency Cell',
            instructions: [
              'Follow all official instructions transmitted through this broadcast.',
              'Keep emergency contact numbers handy and check in with vulnerable family members.',
              'Ensure battery backup and essential emergency supplies are stocked.',
            ],
            helpline: '112',
          },
        ]
      : []),
    ...STATIC_EMERGENCY_ALERTS,
  ];

  const filteredAlerts = allAlerts.filter((item) => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'critical') return item.severity === 'critical';
    if (selectedFilter === 'warning') return item.severity === 'warning';
    return item.category === selectedFilter;
  });

  // News videos related to emergency, weather, or updates
  const relatedVideos = videos
    .filter((v) => {
      const q = (v.title + ' ' + v.description + ' ' + v.tags.join(' ')).toLowerCase();
      return (
        q.includes('rain') ||
        q.includes('flood') ||
        q.includes('weather') ||
        q.includes('alert') ||
        q.includes('breaking') ||
        q.includes('update') ||
        q.includes('news')
      );
    })
    .slice(0, 4);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors shadow-xs cursor-pointer mt-0.5"
            title="Return to Home Feed"
            id="btn-emergency-back-home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
                Emergency Alerts & Public Safety Hub
              </h1>
              {globalSettings.emergencyAlertEnabled ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-black bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-800">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                  LIVE BROADCAST
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  STATUS NORMAL
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-3xl">
              Official real-time disaster alerts, cyclone & flood bulletins, civic emergency directives, and 24/7 crisis helplines across the state.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {(currentUserRole === 'chief_admin' || currentUserRole === 'admin') && (
            <button
              type="button"
              id="btn-emergency-admin-manage"
              onClick={() => onNavigate('admin-settings')}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold transition-all border border-zinc-300 dark:border-zinc-700 cursor-pointer shadow-xs"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Manage Broadcasts</span>
            </button>
          )}

          <button
            type="button"
            id="btn-emergency-share-page"
            onClick={() => {
              if (onOpenShare) {
                onOpenShare({
                  title: 'Videx News Emergency Alerts & Public Safety Directory',
                  text: 'Access live emergency advisories and 24/7 disaster helpline numbers on Videx News.',
                  url: window.location.href,
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
                setCopiedAlertId('page-url');
                setTimeout(() => setCopiedAlertId(null), 2500);
              }
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
          >
            <Share2 className="w-4 h-4" />
            <span>{copiedAlertId === 'page-url' ? 'Link Copied!' : 'Share Alerts'}</span>
          </button>
        </div>
      </div>

      {/* Hero Live Broadcast Spotlight Card */}
      {globalSettings.emergencyAlertEnabled ? (
        <div
          id="hero-active-emergency-broadcast"
          className={`mb-8 p-5 sm:p-6 rounded-2xl border transition-all shadow-md ${
            globalSettings.emergencyAlertSeverity === 'critical'
              ? 'bg-red-500/10 border-red-500/50 dark:bg-red-950/30'
              : globalSettings.emergencyAlertSeverity === 'warning'
              ? 'bg-amber-500/10 border-amber-500/50 dark:bg-amber-950/30'
              : 'bg-blue-500/10 border-blue-500/50 dark:bg-blue-950/30'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-700/60">
            <div className="flex items-center gap-3">
              <div
                className={`p-3 rounded-2xl text-white shadow-xs ${
                  globalSettings.emergencyAlertSeverity === 'critical'
                    ? 'bg-red-600'
                    : globalSettings.emergencyAlertSeverity === 'warning'
                    ? 'bg-amber-600'
                    : 'bg-blue-600'
                }`}
              >
                <Radio className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-red-600 dark:text-red-400">
                    Live Broadcast In Effect
                  </span>
                  <span className="text-zinc-400 dark:text-zinc-600">•</span>
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Priority Direct Transmission
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white mt-0.5">
                  Statewide Emergency Directives & Public Advisory
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto">
              <span
                className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                  globalSettings.emergencyAlertSeverity === 'critical'
                    ? 'bg-red-600 text-white'
                    : globalSettings.emergencyAlertSeverity === 'warning'
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-blue-600 text-white'
                }`}
              >
                {globalSettings.emergencyAlertSeverity || 'Critical'} Priority
              </span>
            </div>
          </div>

          <div className="mt-4 text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 leading-relaxed">
            {globalSettings.emergencyAlertMessage}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-zinc-200/70 dark:border-zinc-700/40">
            <div className="flex items-center gap-4 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-red-500" />
                Coverage: State Disaster Authority (SDMA)
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Broadcasting Continuous Feed
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(globalSettings.emergencyAlertMessage, 'live-banner')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-xs font-bold text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-750 transition-all cursor-pointer shadow-xs"
              >
                {copiedAlertId === 'live-banner' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Alert Text</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-8 p-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 dark:text-white text-sm sm:text-base">
                No Active State Emergency Broadcast
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Weather patterns and civic infrastructure operating normally. Standard district advisories and 24/7 crisis numbers are listed below.
              </p>
            </div>
          </div>
          {(currentUserRole === 'chief_admin' || currentUserRole === 'admin') && (
            <button
              type="button"
              onClick={() => onNavigate('admin-settings')}
              className="px-3.5 py-1.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-bold hover:scale-105 transition-transform cursor-pointer shrink-0"
            >
              Deploy Alert Banner
            </button>
          )}
        </div>
      )}

      {/* Main Grid: Alerts Feed + Emergency Helplines Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Alerts Stream */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: 'all', label: 'All Alerts', count: allAlerts.length },
              { id: 'critical', label: 'Critical Severity', count: allAlerts.filter(a => a.severity === 'critical').length },
              { id: 'warning', label: 'Warnings & Notices', count: allAlerts.filter(a => a.severity === 'warning').length },
              { id: 'flood', label: 'Floods & Rivers', count: allAlerts.filter(a => a.category === 'flood').length },
              { id: 'weather', label: 'Weather & Storms', count: allAlerts.filter(a => a.category === 'weather').length },
              { id: 'civic', label: 'Civic Directives', count: allAlerts.filter(a => a.category === 'civic').length },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFilter(f.id as any)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  selectedFilter === f.id
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                <span>{f.label}</span>
                <span className="px-1.5 py-0.2 rounded-full text-xs font-black bg-black/10 dark:bg-white/20">
                  {f.count}
                </span>
              </button>
            ))}
          </div>

          {/* List of Alerts */}
          <div className="space-y-4">
            {filteredAlerts.map((alert) => {
              const isExpanded = expandedAlerts[alert.id] ?? false;
              const isCritical = alert.severity === 'critical';
              const isWarning = alert.severity === 'warning';

              return (
                <div
                  key={alert.id}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    isCritical
                      ? 'border-red-300 dark:border-red-900/60 bg-red-50/30 dark:bg-red-950/15'
                      : isWarning
                      ? 'border-amber-300 dark:border-amber-900/60 bg-amber-50/30 dark:bg-amber-950/15'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
                  }`}
                >
                  {/* Alert Header */}
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2.5 rounded-xl shrink-0 ${
                            isCritical
                              ? 'bg-red-600 text-white'
                              : isWarning
                              ? 'bg-amber-500 text-zinc-950'
                              : 'bg-blue-600 text-white'
                          }`}
                        >
                          {alert.category === 'flood' ? (
                            <Droplets className="w-5 h-5" />
                          ) : alert.category === 'weather' ? (
                            <CloudLightning className="w-5 h-5" />
                          ) : alert.category === 'health' ? (
                            <LifeBuoy className="w-5 h-5" />
                          ) : (
                            <AlertTriangle className="w-5 h-5" />
                          )}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-extrabold uppercase tracking-wider ${
                                isCritical
                                  ? 'bg-red-600 text-white'
                                  : isWarning
                                  ? 'bg-amber-500 text-zinc-950'
                                  : 'bg-blue-600 text-white'
                              }`}
                            >
                              {alert.severity}
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                              {alert.issuedAt}
                            </span>
                            <span className="text-zinc-300 dark:text-zinc-700">•</span>
                            <span className="text-xs text-zinc-600 dark:text-zinc-300 font-semibold flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-red-500" />
                              {alert.region}
                            </span>
                          </div>

                          <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white leading-snug">
                            {alert.title}
                          </h3>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleExpand(alert.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        title={isExpanded ? 'Collapse advisory' : 'Expand full instructions'}
                      >
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </button>
                    </div>

                    <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-3 leading-relaxed">
                      {alert.message}
                    </p>

                    {/* Expandable Instructions and Actions */}
                    {isExpanded && alert.instructions && alert.instructions.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800 animate-in fade-in duration-200">
                        <div className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                          Citizen Safety Directives & Precautions
                        </div>
                        <ul className="space-y-1.5 mb-4">
                          {alert.instructions.map((inst, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-zinc-800 dark:text-zinc-200">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                              <span>{inst}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                          <span className="italic">Authority: {alert.authority}</span>
                          {alert.helpline && (
                            <a
                              href={`tel:${alert.helpline}`}
                              className="inline-flex items-center gap-1.5 font-bold text-red-600 dark:text-red-400 hover:underline"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                              Emergency Line: {alert.helpline}
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Footer Actions */}
                    <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                      <button
                        type="button"
                        onClick={() => toggleExpand(alert.id)}
                        className="text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                      >
                        {isExpanded ? 'Show Less' : 'View Directives & Safety Checklist →'}
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(`${alert.title}\n\n${alert.message}`, alert.id)}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                          title="Copy alert text"
                        >
                          {copiedAlertId === alert.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (onOpenShare) {
                              onOpenShare({
                                title: alert.title,
                                text: alert.message,
                                url: window.location.href,
                              });
                            } else {
                              handleCopy(`${alert.title}\n\n${alert.message}\n\nVia Videx News`, alert.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                          title="Share alert"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Related Emergency Video Coverage */}
          {relatedVideos.length > 0 && (
            <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                <Radio className="w-5 h-5 text-red-600" />
                Related Live & News Reports
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedVideos.map((video) => (
                  <div
                    key={video.id}
                    onClick={() => onSelectVideo?.(video)}
                    className="group flex flex-col rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-red-500/50 transition-all cursor-pointer shadow-xs"
                  >
                    <div className="relative aspect-video w-full bg-zinc-800 overflow-hidden">
                      <img
                        src={getVideoThumbnail(video.thumbnailUrl || video.thumbnail)}
                        onError={handleThumbnailError}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg">
                          <Play className="w-5 h-5 fill-white" />
                        </div>
                      </div>
                      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-xs font-bold bg-black/80 text-white">
                        {video.duration}
                      </span>
                    </div>
                    <div className="p-3 flex-1 flex flex-col justify-between">
                      <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white line-clamp-2 leading-tight">
                        {video.title}
                      </h4>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 flex items-center justify-between">
                        <span>{video.channelName}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Column: 24/7 Verified Helplines Directory */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs">
            <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-900 dark:text-white text-base">
                  24/7 Crisis Helplines
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Direct tap to dial verified responders
                </p>
              </div>
            </div>

            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {EMERGENCY_HELPLINES.map((line) => {
                const isCopied = copiedHelpline === line.number;
                return (
                  <div key={line.number} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 group">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                        {line.name}
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                        {line.desc}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(line.number, line.number, true)}
                        className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        title="Copy number"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <a
                        href={`tel:${line.number.replace(/[^0-9]/g, '')}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 text-xs font-black transition-colors"
                        title={`Call ${line.number}`}
                      >
                        <PhoneCall className="w-3 h-3" />
                        <span>{line.number}</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Disaster Preparedness Checklist */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-850/50 p-5">
            <div className="flex items-center gap-2 mb-3">
              <ShieldAlert className="w-5 h-5 text-amber-500" />
              <h4 className="font-bold text-zinc-900 dark:text-white text-sm">
                Severe Storm Survival Checklist
              </h4>
            </div>
            <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                <span>Keep phone battery fully charged and store power banks.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                <span>Stock sufficient non-perishable food and bottled drinking water for 72 hours.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                <span>Keep basic first-aid medications and waterproof torch ready.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                <span>Do not walk or drive through flowing water or waterlogged underpasses.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
