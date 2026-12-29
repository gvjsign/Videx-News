import React, { useState, useEffect } from 'react';
import {
  SlidersHorizontal,
  Power,
  AlertTriangle,
  Radio,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  CheckCircle2,
  Clock,
  Shield,
  Zap,
  Lock,
  Unlock,
  Users,
  MessageSquare,
  DollarSign,
  Info,
  Layers,
  ImageIcon,
  Sparkles,
  ExternalLink,
  BarChart3,
  Send,
  Building2,
  Globe,
} from 'lucide-react';
import { DomainSettingsModal } from '../DomainSettingsModal';
import { GlobalAppSettings, BreakingNewsItem } from '../../types';
import { BREAKING_NEWS_ITEMS } from '../../data/mockData';
import { getMeasurementId, initGoogleAnalytics, trackGAEvent } from '../../utils/googleAnalytics';
import { logFirebaseAnalyticsEvent, updateFirebaseMeasurementId } from '../../lib/firebase';
import { isAdsEnabledForFreeUsers, setAdsEnabledForFreeUsers, isAdsEnabledForPaidUsers, setAdsEnabledForPaidUsers } from '../../data/ads';

export const SETTINGS_STORAGE_KEY = 'videx_global_app_settings';
export const AUDIT_LOGS_STORAGE_KEY = 'videx_audit_logs';

export const DEFAULT_GLOBAL_SETTINGS: GlobalAppSettings = {
  maintenanceModeEnabled: false,
  maintenanceTitle: 'Platform Scheduled Maintenance',
  maintenanceMessage:
    'Videx News broadcasting systems are currently undergoing scheduled infrastructure upgrades. Regular district reporting and live video feeds will resume shortly.',
  maintenanceEstimatedTime: 'Expected completion: ~30 minutes',
  maintenanceAllowAdminBypass: true,
  announcementTickerEnabled: true,
  tickerTitle: 'Videx News',
  tickerSpeed: 15,
  tickerTheme: 'gold',
  emergencyAlertEnabled: false,
  emergencyAlertMessage:
    '🔴 Heavy Rainfall & Cyclone Alert: Godavari river levels at warning mark in East & West Godavari districts. Civic authorities advise vigilance.',
  emergencyAlertSeverity: 'critical',
  userRegistrationEnabled: true,
  commentsReactionsEnabled: true,
  autoRefreshFeed: true,
  monetizationBadgesEnabled: true,
  userSettingsBannerManagementEnabled: true,
  lowerThirdAnimationsEnabled: true,
  tickerAdEnabled: false,
  tickerNewsDurationSeconds: 15,
  tickerAdDurationSeconds: 10,
  customAnnouncements: BREAKING_NEWS_ITEMS,
  lastUpdatedBy: 'gvksign@gmail.com',
  lastUpdatedAt: new Date().toISOString(),
};

export const resetAdminControlSettings = (actorEmail: string = 'gvksign@gmail.com'): GlobalAppSettings => {
  const freshSettings: GlobalAppSettings = {
    ...DEFAULT_GLOBAL_SETTINGS,
    customAnnouncements: BREAKING_NEWS_ITEMS,
    lastUpdatedBy: actorEmail,
    lastUpdatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(freshSettings));
    window.dispatchEvent(new CustomEvent('videx_global_settings_changed', { detail: freshSettings }));
    recordAuditLog('GLOBAL_CONFIG_RESET', 'Admin Control Settings', 'Reset all admin control settings and feature flags to verified system defaults', actorEmail);
  } catch (e) {
    console.error('Failed to reset admin control settings:', e);
  }
  return freshSettings;
};

export const getStoredGlobalSettings = (): GlobalAppSettings => {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_GLOBAL_SETTINGS,
        ...parsed,
        customAnnouncements:
          Array.isArray(parsed.customAnnouncements) && parsed.customAnnouncements.length > 0
            ? parsed.customAnnouncements
            : BREAKING_NEWS_ITEMS,
      };
    }
  } catch (e) {
    console.warn('Failed to parse global settings from localStorage', e);
  }
  return {
    ...DEFAULT_GLOBAL_SETTINGS,
    customAnnouncements: BREAKING_NEWS_ITEMS,
  };
};

export const recordAuditLog = (
  action: string,
  target: string,
  details: string,
  actor: string = 'gvksign@gmail.com'
) => {
  try {
    const now = new Date();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedTimestamp = `${String(now.getDate()).padStart(2, '0')} ${
      months[now.getMonth()]
    } ${now.getFullYear()}, ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    const newEntry = {
      id: `log-${Date.now().toString().slice(-4)}`,
      timestamp: formattedTimestamp,
      category: 'SYSTEM_CONFIG',
      action,
      target,
      actor,
      details,
    };

    const raw = localStorage.getItem(AUDIT_LOGS_STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : [];
    const updated = [newEntry, ...existing].slice(0, 100);
    localStorage.setItem(AUDIT_LOGS_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to record audit log', e);
  }
};

interface AdminSettingsTabProps {
  currentUser?: any;
  onSettingsUpdated?: (settings: GlobalAppSettings) => void;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  currentUser,
  onSettingsUpdated,
}) => {
  const [settings, setSettings] = useState<GlobalAppSettings>(getStoredGlobalSettings);
  const [announcements, setAnnouncements] = useState<BreakingNewsItem[]>(() => {
    return settings.customAnnouncements && settings.customAnnouncements.length > 0
      ? settings.customAnnouncements
      : BREAKING_NEWS_ITEMS;
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPreviewMaintenanceOpen, setIsPreviewMaintenanceOpen] = useState(false);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);
  
  // Ad Delivery State
  const [freeUsersAds, setFreeUsersAdsState] = useState(() => isAdsEnabledForFreeUsers());
  const [paidUsersAds, setPaidUsersAdsState] = useState(() => isAdsEnabledForPaidUsers());

  const handleToggleFreeUsersAds = () => {
    const nextVal = !freeUsersAds;
    setFreeUsersAdsState(nextVal);
    setAdsEnabledForFreeUsers(nextVal);
    recordAuditLog('GLOBAL_CONFIG_UPDATE', 'Ads Configuration', `Free users ads changed to ${nextVal ? 'ON' : 'OFF'}`, currentUser?.email || 'gvksign@gmail.com');
  };

  const handleTogglePaidUsersAds = () => {
    const nextVal = !paidUsersAds;
    setPaidUsersAdsState(nextVal);
    setAdsEnabledForPaidUsers(nextVal);
    recordAuditLog('GLOBAL_CONFIG_UPDATE', 'Ads Configuration', `Paid users ads changed to ${nextVal ? 'ON' : 'OFF'}`, currentUser?.email || 'gvksign@gmail.com');
  };

  // Google Analytics GA4 State
  const [gaMeasurementId, setGaMeasurementId] = useState<string>(() => getMeasurementId());
  const [isGaSaved, setIsGaSaved] = useState(false);

  const actorEmail = currentUser?.email || 'gvksign@gmail.com';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSaveGaMeasurementId = async () => {
    const trimmed = gaMeasurementId.trim();
    if (!trimmed) {
      showToast('⚠️ Please provide a valid GA4 Measurement ID (e.g., G-XXXXXXXXXX)');
      return;
    }
    try {
      localStorage.setItem('videx_custom_ga_measurement_id', trimmed);
      initGoogleAnalytics(trimmed);
      await updateFirebaseMeasurementId(trimmed);
      setIsGaSaved(true);
      setTimeout(() => setIsGaSaved(false), 2500);
      showToast(`✅ Firebase & Google Analytics Measurement ID updated to: ${trimmed}`);
      recordAuditLog('GLOBAL_CONFIG_UPDATE', 'Google Analytics & Firebase', `Configured Measurement ID to ${trimmed}`, actorEmail);
    } catch (e) {
      console.error('Failed to save GA ID', e);
    }
  };

  const handleTestGaPing = () => {
    // Dispatch to GA4
    trackGAEvent('admin_manual_telemetry_test', {
      admin_email: actorEmail,
      timestamp: new Date().toISOString(),
      source: 'Admin Settings Control Center',
    });
    // Explicitly dispatch to Firebase Analytics
    logFirebaseAnalyticsEvent('firebase_analytics_test_ping', {
      admin_email: actorEmail,
      timestamp: new Date().toISOString(),
      source: 'Admin Settings Control Center',
      platform: 'web',
    });
    showToast(`📡 Live test event dispatched to Firebase Analytics & GA4 (${gaMeasurementId.trim() || 'Active ID'})! Check Firebase & Analytics console.`);
  };

  // Sync state and notify listeners
  const commitSettings = (
    newSettings: GlobalAppSettings,
    actionNote?: string,
    newsAnnouncements?: BreakingNewsItem[]
  ) => {
    const activeAnnouncements =
      newsAnnouncements !== undefined
        ? newsAnnouncements
        : newSettings.customAnnouncements !== undefined
        ? newSettings.customAnnouncements
        : announcements;

    const updated: GlobalAppSettings = {
      ...newSettings,
      customAnnouncements: activeAnnouncements,
      lastUpdatedBy: actorEmail,
      lastUpdatedAt: new Date().toISOString(),
    };
    setSettings(updated);
    if (newsAnnouncements !== undefined) {
      setAnnouncements(newsAnnouncements);
    }
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent('videx_global_settings_changed', { detail: updated }));
    } catch (e) {
      console.error('Error saving settings', e);
    }
    if (onSettingsUpdated) {
      onSettingsUpdated(updated);
    }
    if (actionNote) {
      recordAuditLog('GLOBAL_CONFIG_UPDATE', 'System Feature Flags', actionNote, actorEmail);
    }
  };

  // Toggle Maintenance Mode
  const handleToggleMaintenance = () => {
    const nextVal = !settings.maintenanceModeEnabled;
    const nextSettings = { ...settings, maintenanceModeEnabled: nextVal };
    commitSettings(
      nextSettings,
      nextVal ? 'Activated Global Maintenance Mode' : 'Deactivated Global Maintenance Mode'
    );
    showToast(
      nextVal
        ? '⚠️ Maintenance Mode activated. Non-admin users are now routed to maintenance notice.'
        : '✅ Maintenance Mode turned OFF. Regular broadcast access restored for all visitors.'
    );
  };

  // Reset Maintenance Mode settings to defaults
  const handleResetMaintenance = () => {
    const next = {
      ...settings,
      maintenanceModeEnabled: false,
      maintenanceTitle: DEFAULT_GLOBAL_SETTINGS.maintenanceTitle,
      maintenanceMessage: DEFAULT_GLOBAL_SETTINGS.maintenanceMessage,
      maintenanceEstimatedTime: DEFAULT_GLOBAL_SETTINGS.maintenanceEstimatedTime,
      maintenanceAllowAdminBypass: true,
    };
    commitSettings(next, 'Reset maintenance mode settings to default configuration');
    showToast('Maintenance settings reset to defaults (Mode OFF).');
  };

  // Toggle Emergency Alert
  const handleToggleEmergencyAlert = () => {
    const nextVal = !settings.emergencyAlertEnabled;
    const nextSettings = { ...settings, emergencyAlertEnabled: nextVal };
    commitSettings(
      nextSettings,
      nextVal
        ? 'Emergency Broadcast Alert Banner Activated'
        : 'Emergency Broadcast Alert Banner Deactivated'
    );
    showToast(
      nextVal
        ? '🚨 High-priority Emergency Broadcast banner deployed.'
        : 'Emergency banner dismissed.'
    );
  };

  // Reset Emergency Alert settings to defaults
  const handleResetEmergencyAlert = () => {
    const next = {
      ...settings,
      emergencyAlertEnabled: false,
      emergencyAlertMessage: DEFAULT_GLOBAL_SETTINGS.emergencyAlertMessage,
      emergencyAlertSeverity: DEFAULT_GLOBAL_SETTINGS.emergencyAlertSeverity,
    };
    commitSettings(next, 'Reset Emergency Broadcast banner to defaults');
    showToast('Emergency alert banner deactivated and reset to baseline advisory.');
  };

  // Reset Feature Governance flags to defaults
  const handleResetGovernanceFlags = () => {
    const next = {
      ...settings,
      userRegistrationEnabled: true,
      commentsReactionsEnabled: true,
      autoRefreshFeed: true,
      monetizationBadgesEnabled: true,
    };
    commitSettings(next, 'Reset Platform Feature Governance flags to defaults');
    showToast('Platform governance flags reset to defaults (all active).');
  };

  // Reset all admin control settings to verified defaults
  const handleConfirmFullReset = () => {
    const fresh = resetAdminControlSettings(actorEmail);
    setSettings(fresh);
    setAnnouncements(BREAKING_NEWS_ITEMS);
    setShowResetConfirmModal(false);
    if (onSettingsUpdated) {
      onSettingsUpdated(fresh);
    }
    showToast('✓ All Admin Control Settings properly reset to factory defaults.');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10" id="admin-global-settings-tab">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-zinc-700 dark:border-zinc-300 text-sm font-semibold animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="p-2 rounded-xl bg-red-100 dark:bg-red-950/70 text-red-600 dark:text-red-400">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
              Admin Control Settings
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            Control platform-wide feature flags, emergency broadcasts, ticker displays, and maintenance modes in real-time.
          </p>
        </div>

        {/* Global Controls & Status Pill */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 border ${
              settings.maintenanceModeEnabled
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 animate-pulse'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                settings.maintenanceModeEnabled ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
            <span>{settings.maintenanceModeEnabled ? 'Maintenance Mode Active' : 'All Systems Live'}</span>
          </div>

          <button
            type="button"
            id="btn-admin-reset-all-settings"
            onClick={() => setShowResetConfirmModal(true)}
            className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
            title="Reset all admin control settings to system defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Admin Control Settings</span>
          </button>
        </div>
      </div>

      {/* Feature 1: Maintenance Mode Card */}
      <section
        id="setting-card-maintenance"
        className={`rounded-2xl border p-5 sm:p-6 transition-all ${
          settings.maintenanceModeEnabled
            ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/60 shadow-sm'
            : 'bg-zinc-50/70 dark:bg-zinc-850/40 border-zinc-200 dark:border-zinc-800'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
          <div className="flex items-start gap-3.5">
            <div
              className={`p-3 rounded-2xl shrink-0 ${
                settings.maintenanceModeEnabled
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <Power className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
                  Maintenance Mode
                </h3>
                <span
                  className={`text-xs font-extrabold uppercase px-2 py-0.5 rounded-full ${
                    settings.maintenanceModeEnabled
                      ? 'bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200'
                      : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {settings.maintenanceModeEnabled ? 'ACTIVE (Downtime)' : 'OFF (Normal)'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
                When activated, non-admin visitors will be presented with a full-screen maintenance notice while you perform system upgrades, database migrations, or scheduled infrastructure servicing.
              </p>
            </div>
          </div>

          {/* Maintenance Master Toggle Button */}
          <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              id="btn-toggle-maintenance-mode"
              onClick={handleToggleMaintenance}
              role="switch"
              aria-checked={settings.maintenanceModeEnabled}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-all shadow-xs active:scale-95 ${
                settings.maintenanceModeEnabled
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>{settings.maintenanceModeEnabled ? 'Disable Maintenance' : 'Enable Maintenance'}</span>
            </button>
          </div>
        </div>

        {/* Maintenance Config Details (Interactive when or before enabled) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-zinc-200/80 dark:border-zinc-800">
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Notice Heading / Title
            </label>
            <input
              type="text"
              value={settings.maintenanceTitle}
              onChange={(e) => {
                const next = { ...settings, maintenanceTitle: e.target.value };
                commitSettings(next);
              }}
              placeholder="e.g. Platform Scheduled Maintenance"
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs sm:text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Estimated Resolution ETA
            </label>
            <div className="relative">
              <input
                type="text"
                value={settings.maintenanceEstimatedTime}
                onChange={(e) => {
                  const next = { ...settings, maintenanceEstimatedTime: e.target.value };
                  commitSettings(next);
                }}
                placeholder="e.g. Expected completion: ~30 minutes"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs sm:text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
              <Clock className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Custom Downtime Announcement Message
            </label>
            <textarea
              rows={2}
              value={settings.maintenanceMessage}
              onChange={(e) => {
                const next = { ...settings, maintenanceMessage: e.target.value };
                commitSettings(next);
              }}
              placeholder="Enter details for viewers regarding this downtime..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs sm:text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden resize-none"
            />
          </div>

          <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-2.5">
              <Shield className="w-4 h-4 text-red-500" />
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                  Admin Bypass Capability
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Allow logged-in Admins to inspect pages and test features while maintenance is active.
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.maintenanceAllowAdminBypass}
                  onChange={(e) => {
                    const next = { ...settings, maintenanceAllowAdminBypass: e.target.checked };
                    commitSettings(next, 'Toggled Maintenance Admin Bypass');
                  }}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-hidden rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-emerald-600"></div>
              </label>

              <button
                type="button"
                onClick={() => setIsPreviewMaintenanceOpen(true)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Splash</span>
              </button>

              <button
                type="button"
                onClick={handleResetMaintenance}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Reset maintenance settings to default"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Maintenance</span>
              </button>
            </div>
          </div>
        </div>
      </section>



      {/* Feature 3: Emergency Broadcast Banner Card */}
      <section
        id="setting-card-emergency-alert"
        className={`rounded-2xl border p-5 sm:p-6 transition-all ${
          settings.emergencyAlertEnabled
            ? 'bg-red-50/70 dark:bg-red-950/20 border-red-300 dark:border-red-800/60 shadow-sm'
            : 'bg-zinc-50/70 dark:bg-zinc-850/40 border-zinc-200 dark:border-zinc-800'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`p-3 rounded-2xl shrink-0 ${
                settings.emergencyAlertEnabled
                  ? 'bg-red-600 text-white shadow-md'
                  : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
                  State Emergency Broadcast Banner
                </h3>
                <span
                  className={`text-xs font-extrabold uppercase px-2 py-0.5 rounded-full ${
                    settings.emergencyAlertEnabled
                      ? 'bg-red-200 dark:bg-red-900 text-red-900 dark:text-red-200 animate-pulse'
                      : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {settings.emergencyAlertEnabled ? 'BROADCASTING AT TOP' : 'INACTIVE'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
                High-visibility emergency banner displayed at the absolute top of the viewport for cyclone warnings, flood evacuations, or civic safety directives across Telangana.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto flex-wrap">
            <button
              type="button"
              id="btn-toggle-emergency-alert"
              onClick={handleToggleEmergencyAlert}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm cursor-pointer transition-all shadow-xs ${
                settings.emergencyAlertEnabled
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              <span>{settings.emergencyAlertEnabled ? 'Dismiss Banner' : 'Deploy Emergency Banner'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetEmergencyAlert}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Reset emergency advisory to default"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Alert</span>
            </button>
          </div>
        </div>

        <div className="space-y-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
          <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
            Emergency Alert Message & Advisory
          </label>
          <input
            type="text"
            value={settings.emergencyAlertMessage}
            onChange={(e) => {
              const next = { ...settings, emergencyAlertMessage: e.target.value };
              commitSettings(next);
            }}
            placeholder="e.g. 🔴 Heavy Rainfall Warning: Godavari river levels at danger mark..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs sm:text-sm focus:ring-2 focus:ring-red-500 focus:outline-hidden"
          />
        </div>
      </section>

      {/* Feature 4: Platform Governance Flags */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
              Ad Delivery Configuration
            </h3>
          </div>
        </div>

        <div className="pt-3 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Free Users Toggle */}
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">
                <span>Free Users Ad Delivery</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  freeUsersAds 
                    ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300' 
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                }`}>
                  {freeUsersAds ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Standard ad frequency cooldown during video playback
              </p>
            </div>
            <button
              type="button"
              id="toggle-free-users-ads"
              onClick={handleToggleFreeUsersAds}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                freeUsersAds ? 'bg-emerald-600' : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
              role="switch"
              aria-checked={freeUsersAds}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  freeUsersAds ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Paid / Pro Users Toggle */}
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">
                <span>Paid / Pro Users Ad Delivery</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  paidUsersAds 
                    ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300' 
                    : 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300'
                }`}>
                  {paidUsersAds ? 'ON (Testing)' : 'Ad-Free (Default)'}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Videx Pro subscribers receive ad-free streaming by default
              </p>
            </div>
            <button
              type="button"
              id="toggle-paid-users-ads"
              onClick={handleTogglePaidUsersAds}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                paidUsersAds ? 'bg-emerald-600' : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
              role="switch"
              aria-checked={paidUsersAds}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  paidUsersAds ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Feature 5: Platform Governance Flags */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-red-600 dark:text-red-400" />
            <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
              Platform Feature Governance
            </h3>
          </div>
          <button
            type="button"
            onClick={handleResetGovernanceFlags}
            className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Flags to Default</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Item 1: Reporter Registrations */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-850/50">
            <div className="flex items-center gap-3">
              <Users className="w-4 h-4 text-zinc-500" />
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                  New Reporter Applications
                </span>
                <span className="text-xs text-zinc-500">
                  Allow journalists to register and submit district channel requests.
                </span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.userRegistrationEnabled}
                onChange={(e) => {
                  const next = { ...settings, userRegistrationEnabled: e.target.checked };
                  commitSettings(next, 'Toggled Reporter Registration Flag');
                  showToast(
                    e.target.checked
                      ? 'Reporter registrations enabled.'
                      : 'Reporter registrations paused.'
                  );
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-hidden rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-red-600"></div>
            </label>
          </div>

          {/* Item 2: Comments & Reactions */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-850/50">
            <div className="flex items-center gap-3">
              <MessageSquare className="w-4 h-4 text-zinc-500" />
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                  Comments & Reactions
                </span>
                <span className="text-xs text-zinc-500">
                  Global switch for public discussions and thumbs on news telecasts.
                </span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.commentsReactionsEnabled}
                onChange={(e) => {
                  const next = { ...settings, commentsReactionsEnabled: e.target.checked };
                  commitSettings(next, 'Toggled Comments & Reactions Flag');
                  showToast(
                    e.target.checked
                      ? 'Comments and reactions enabled.'
                      : 'Comments and reactions locked.'
                  );
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-hidden rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-red-600"></div>
            </label>
          </div>

          {/* Item 3: Auto-Refresh Feed */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-850/50">
            <div className="flex items-center gap-3">
              <Zap className="w-4 h-4 text-zinc-500" />
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                  Automatic Feed Refresh
                </span>
                <span className="text-xs text-zinc-500">
                  Live background sync of newly published reports every 60 seconds.
                </span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.autoRefreshFeed}
                onChange={(e) => {
                  const next = { ...settings, autoRefreshFeed: e.target.checked };
                  commitSettings(next, 'Toggled Auto-Refresh Feed Flag');
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-hidden rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-red-600"></div>
            </label>
          </div>

          {/* Item 4: Monetization Badges */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-850/50">
            <div className="flex items-center gap-3">
              <DollarSign className="w-4 h-4 text-zinc-500" />
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                  Monetization & Payout Badges
                </span>
                <span className="text-xs text-zinc-500">
                  Show creator revenue tiers and district telecast share badges.
                </span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.monetizationBadgesEnabled}
                onChange={(e) => {
                  const next = { ...settings, monetizationBadgesEnabled: e.target.checked };
                  commitSettings(next, 'Toggled Monetization Badges Flag');
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-hidden rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-red-600"></div>
            </label>
          </div>

          {/* Item 5: User Settings Channel Banner Management */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-850/50 md:col-span-2">
            <div className="flex items-center gap-3">
              <ImageIcon className="w-4 h-4 text-blue-500 shrink-0" />
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                  User Settings Channel Banner Management & Rotation
                </span>
                <span className="text-xs text-zinc-500">
                  Allow creators and channel owners to manage, upload, and configure 1-minute serial rotating activated banners in their User Settings section.
                </span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.userSettingsBannerManagementEnabled ?? true}
                onChange={(e) => {
                  const next = { ...settings, userSettingsBannerManagementEnabled: e.target.checked };
                  commitSettings(next, 'Toggled User Settings Banner Management Flag');
                  showToast(
                    e.target.checked
                      ? 'User Settings Banner Management enabled for creators.'
                      : 'User Settings Banner Management restricted by admin.'
                  );
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-hidden rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-red-600"></div>
            </label>
          </div>
        </div>
      </section>

      {/* SECTION 5: FIREBASE ANALYTICS & GOOGLE ANALYTICS (GA4) TELEMETRY & REPORTING */}
      <section
        id="admin-google-analytics-section"
        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
                  Firebase Analytics & Google Analytics 4 (GA4)
                </h3>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400 border border-orange-300/60 dark:border-orange-800/60">
                  <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                  Firebase SDK Active
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300/60 dark:border-emerald-800/60">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  GA4 Telemetry
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
                Automatically monitors page views, video player streams, Shorts impressions, search queries, user actions, channel subscriptions, and content shares directly through Firebase Analytics.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              Analytics Measurement ID (Tracking ID)
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={gaMeasurementId}
                  onChange={(e) => setGaMeasurementId(e.target.value)}
                  placeholder="G-XXXXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 text-xs sm:text-sm font-mono font-bold text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveGaMeasurementId}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm transition-all shadow-xs cursor-pointer active:scale-95 shrink-0"
              >
                {isGaSaved ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save ID</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleTestGaPing}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold text-xs sm:text-sm transition-all cursor-pointer active:scale-95 shrink-0"
                title="Send a sample test event to Firebase Analytics & GA4"
              >
                <Send className="w-4 h-4 text-orange-500" />
                <span>Send Test Ping</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              
              <span>•</span>
              <span>Env: <code className="bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded text-orange-600 dark:text-orange-400 font-mono">VITE_FIREBASE_MEASUREMENT_ID</code></span>
            </div>
          </div>

          <div className="rounded-xl border border-orange-100 dark:border-orange-900/40 bg-orange-50/40 dark:bg-orange-950/20 p-3.5 space-y-2 text-xs">
            <span className="font-bold text-orange-900 dark:text-orange-200 block">
              Active Firebase & GA4 Events:
            </span>
            <ul className="space-y-1 text-xs text-zinc-600 dark:text-zinc-300">
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                <span><strong>page_view:</strong> SPA route and modal view transitions</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                <span><strong>video_start:</strong> Video player stream initialization</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                <span><strong>search:</strong> Regional keyword searches</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                <span><strong>subscribe_channel:</strong> User channel subscriptions</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                <span><strong>share:</strong> Social & video link shares</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                <span><strong>firebase_analytics_test_ping:</strong> Diagnostic manual pings</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 6: CUSTOM DOMAIN & HOSTING DNS */}
      <section className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-zinc-900 dark:text-white">
                Custom Domain &amp; Firebase Hosting DNS
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Check live A, TXT, and nameserver records for <strong className="font-mono text-zinc-800 dark:text-zinc-200">videxnews.com</strong> and verify it points to Firebase Hosting.
              </p>
            </div>
          </div>
          <button
            id="btn-open-domain-settings"
            type="button"
            onClick={() => setIsDomainModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 shadow-sm"
          >
            <Globe className="w-4 h-4" />
            <span>Domain Settings &amp; DNS Check</span>
          </button>
        </div>
      </section>

      <DomainSettingsModal
        isOpen={isDomainModalOpen}
        onClose={() => setIsDomainModalOpen(false)}
        defaultDomain="videxnews.com"
      />

      {/* Maintenance Preview Modal */}
      {isPreviewMaintenanceOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center shadow-2xl space-y-5 relative">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center border border-amber-500/20 shadow-inner">
              <Power className="w-8 h-8 animate-pulse" />
            </div>

            <div>
              <div className="inline-block px-3 py-1 rounded-full bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-300 text-xs font-black uppercase tracking-wider mb-2">
                Videx News Live Telecast Notice
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white">
                {settings.maintenanceTitle}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                {settings.maintenanceMessage}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-750 flex items-center justify-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-300">
              <Clock className="w-4 h-4 text-amber-500" />
              <span>{settings.maintenanceEstimatedTime}</span>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setIsPreviewMaintenanceOpen(false)}
                className="w-full py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold text-xs sm:text-sm hover:opacity-90 transition-opacity cursor-pointer"
              >
                Close Preview (Return to Admin Console)
              </button>
              <span className="text-xs text-zinc-400">
                This simulated splash screen is shown to visitors when Maintenance Mode is switched ON.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Reset Admin Control Settings Confirmation Modal */}
      {showResetConfirmModal && (
        <div
          id="modal-reset-admin-settings"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
        >
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-7 max-w-lg w-full text-left shadow-2xl space-y-5 relative">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 border border-red-200 dark:border-red-900">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 id="reset-modal-title" className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white">
                  Reset Admin Control Settings
                </h3>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  Restore all global controls, emergency alerts, ticker bulletins, and broadcast feature flags to factory default specifications.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-zinc-50 dark:bg-zinc-850/70 border border-zinc-200 dark:border-zinc-800 p-4 space-y-2.5 text-xs text-zinc-700 dark:text-zinc-300">
              <div className="font-bold text-zinc-900 dark:text-white text-xs uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>The following settings will be reset:</span>
              </div>
              <ul className="space-y-2 pl-1">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                  <span><strong>Maintenance Mode:</strong> Disabled (public broadcast access open)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span><strong>Breaking News Ticker:</strong> Visible (Speed: 35s, Theme: Gold, Brand: Videx News)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                  <span><strong>Ticker Bulletins:</strong> Restored to verified Telangana state news dispatches</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                  <span><strong>Emergency Banner:</strong> Inactive (reset to baseline cyclone advisory)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                  <span><strong>Feature Governance:</strong> Registrations, comments, auto-refresh, monetization active</span>
                </li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirmModal(false)}
                className="px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs sm:text-sm font-bold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-reset-all-settings"
                onClick={handleConfirmFullReset}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Confirm & Reset All Settings</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
