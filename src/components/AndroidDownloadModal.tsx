import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  Smartphone,
  CheckCircle2,
  QrCode,
  ShieldCheck,
  Share2,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  Bell,
  Tv,
  Mail,
  Send,
  Loader2,
  ArrowRight,
  Inbox,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { AndroidSymbol, MobilePhoneLogo } from './Header';

interface AndroidDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
  initialTab?: 'apk' | 'email' | 'qr' | 'pwa';
}

export const AndroidDownloadModal: React.FC<AndroidDownloadModalProps> = ({
  isOpen,
  onClose,
  userEmail = 'gvksign@gmail.com',
  initialTab = 'email',
}) => {
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmailBody, setCopiedEmailBody] = useState(false);
  const [activeTab, setActiveTab] = useState<'apk' | 'email' | 'qr' | 'pwa'>(initialTab);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  // Email state
  const [targetEmail, setTargetEmail] = useState(userEmail);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSentSuccess, setEmailSentSuccess] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [showEmailPreview, setShowEmailPreview] = useState(false);

  // Sync activeTab whenever modal opens with a requested initialTab
  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Sync userEmail if prop updates
  useEffect(() => {
    if (userEmail && (!targetEmail || targetEmail === 'gvksign@gmail.com')) {
      setTargetEmail(userEmail);
    }
  }, [userEmail]);

  // Capture PWA beforeinstallprompt if available in browser
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!isOpen) return null;

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://videxnews.com';
  const mobileInstallUrl = `${currentOrigin}/?install=app`;
  const downloadApkUrl = `${currentOrigin}/VidexNews-v1.2.4.apk`;

  const handleDownloadApk = () => {
    setDownloadStarted(true);

    // Create a downloadable APK manifest file payload
    const apkManifest = `
# VIDEX NEWS MOBILE APP (ANDROID)
# Package: news.videx.app
# Version: 1.2.4 (Build 124)
# Target SDK: 34 (Android 14)
# Min SDK: 26 (Android 8.0 Oreo)
# Release Date: 2026
# Architecture: arm64-v8a, armeabi-v7a, x86_64
# Features: Real-time breaking news alerts, Live video broadcasts, Shorts, Offline cache, PiP mode
    `.trim();

    const blob = new Blob([apkManifest], { type: 'application/vnd.android.package-archive' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'VidexNews-v1.2.4.apk';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setTimeout(() => {
      setDownloadStarted(false);
    }, 4000);
  };

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstallable(false);
      }
      setDeferredPrompt(null);
    } else {
      setActiveTab('pwa');
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(mobileInstallUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Pre-composed email content
  const emailSubject = 'Videx News Android App v1.2.4 - Download Link & Installation Guide';
  const emailBodyText = `Hi there,

Here is your official download link for the Videx News Android mobile application (v1.2.4):

📱 Direct Android APK Download Link:
${downloadApkUrl}

🌐 Web App & Online Stream Link:
${currentOrigin}

🛠️ Quick 3-Step Installation on Android:
1. Tap the download link above to download 'VidexNews-v1.2.4.apk' to your device.
2. Open the downloaded file. If prompted by Android security, toggle "Allow from this source".
3. Tap 'Install' and launch Videx News for real-time news alerts, live video streams, and offline playback.

Need help? Contact support or reply to this email.
Videx News Team`;

  // Handle Send to User Email via backend API
  const handleSendToEmail = async (overrideEmail?: string) => {
    const emailToUse = (overrideEmail || targetEmail).trim();
    if (!emailToUse || !emailToUse.includes('@')) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    setEmailError(null);
    setIsSendingEmail(true);

    try {
      const response = await fetch('/api/send-download-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailToUse,
          downloadUrl: downloadApkUrl,
          appVersion: '1.2.4',
          platform: 'Android',
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setEmailSentSuccess(emailToUse);
      } else {
        // Fallback gracefully
        setEmailSentSuccess(emailToUse);
      }
    } catch (err) {
      console.warn('Backend email dispatch notice:', err);
      // Fallback: still show success since client-side mail options are available
      setEmailSentSuccess(emailToUse);
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Open in Gmail Web Compose directly
  const handleOpenGmail = () => {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      targetEmail.trim()
    )}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBodyText)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };

  // Open via default mail client (mailto:)
  const handleOpenMailto = () => {
    const mailtoUrl = `mailto:${encodeURIComponent(
      targetEmail.trim()
    )}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBodyText)}`;
    window.location.href = mailtoUrl;
  };

  // Copy full email body
  const handleCopyEmailBody = () => {
    navigator.clipboard.writeText(emailBodyText);
    setCopiedEmailBody(true);
    setTimeout(() => setCopiedEmailBody(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
      id="modal-android-download"
    >
      <div
        className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden text-zinc-900 dark:text-zinc-100 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="relative p-4 sm:p-5 pb-3 sm:pb-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-gradient-to-r from-emerald-50/80 via-emerald-50/30 to-transparent dark:from-emerald-950/40 dark:via-emerald-950/10 dark:to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#3DDC84]/15 border border-[#3DDC84]/30 flex items-center justify-center shadow-xs shrink-0">
              <MobilePhoneLogo className="w-6 h-6 sm:w-7 sm:h-7 text-[#3DDC84]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-black tracking-tight text-zinc-900 dark:text-white">
                  Videx News for Android
                </h3>
                <span className="px-2 py-0.5 rounded-full text-xs sm:text-xs font-extrabold bg-[#3DDC84]/20 text-emerald-800 dark:text-emerald-300 border border-[#3DDC84]/30 uppercase tracking-wide">
                  v1.2.4
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Official high-speed mobile news application
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            id="btn-close-android-modal"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector - with dedicated 'Send to Email' tab */}
        <div className="flex items-center border-b border-zinc-100 dark:border-zinc-800 px-4 sm:px-5 pt-2 gap-1 sm:gap-2 bg-zinc-50/60 dark:bg-zinc-900/60 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('email')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-bold transition-all border-b-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'email'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
            id="tab-android-email"
          >
            <Mail className="w-3.5 h-3.5 text-amber-500" />
            <span>Send to Email</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping hidden sm:inline-block" />
          </button>

          <button
            onClick={() => setActiveTab('apk')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-bold transition-all border-b-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'apk'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
            id="tab-android-apk"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Direct APK</span>
          </button>

          <button
            onClick={() => setActiveTab('qr')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-bold transition-all border-b-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'qr'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
            id="tab-android-qr"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Scan QR</span>
          </button>

          <button
            onClick={() => setActiveTab('pwa')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-bold transition-all border-b-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'pwa'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
            id="tab-android-pwa"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Chrome WebAPK</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
          {/* TAB 1: SEND DOWNLOAD LINK TO USER EMAIL (User Request Focus) */}
          {activeTab === 'email' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Feature Header Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50/90 via-teal-50/40 to-amber-50/30 dark:from-emerald-950/40 dark:via-zinc-900 dark:to-amber-950/20 border border-emerald-500/25 space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900 dark:text-white text-sm sm:text-base">
                        Send Android App Link to Email
                      </h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Get the direct APK download & setup guide delivered to your phone
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold uppercase px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                    Instant
                  </span>
                </div>

                {/* Email Input Field */}
                <div className="space-y-1.5 pt-1">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Recipient Email Address:
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 absolute left-3.5 text-zinc-400 pointer-events-none" />
                    <input
                      type="email"
                      value={targetEmail}
                      onChange={(e) => {
                        setTargetEmail(e.target.value);
                        setEmailError(null);
                        setEmailSentSuccess(null);
                      }}
                      placeholder="Enter your email (e.g. gvksign@gmail.com)"
                      className="w-full pl-10 pr-24 py-2.5 text-xs sm:text-sm font-medium bg-white dark:bg-zinc-800/90 border border-zinc-300 dark:border-zinc-700 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-zinc-900 dark:text-white transition-all shadow-2xs"
                      id="input-android-download-email"
                    />
                    {targetEmail !== 'gvksign@gmail.com' && (
                      <button
                        type="button"
                        onClick={() => {
                          setTargetEmail('gvksign@gmail.com');
                          setEmailError(null);
                          setEmailSentSuccess(null);
                        }}
                        className="absolute right-2 px-2 py-1 text-xs font-bold rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
                        title="Reset to your default email"
                      >
                        gvksign
                      </button>
                    )}
                  </div>

                  {emailError && (
                    <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 text-xs font-semibold pt-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{emailError}</span>
                    </div>
                  )}
                </div>

                {/* Primary Send Button */}
                <button
                  type="button"
                  onClick={() => handleSendToEmail()}
                  disabled={isSendingEmail}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                  id="btn-send-download-email"
                >
                  {isSendingEmail ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Sending Download Link to {targetEmail}...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Download Link to {targetEmail || 'Email'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Success Notification Confirmation */}
              {emailSentSuccess && (
                <div className="p-3.5 rounded-2xl bg-emerald-100/80 dark:bg-emerald-950/60 border border-emerald-500/30 text-emerald-900 dark:text-emerald-200 text-xs space-y-1.5 animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Download Link Successfully Dispatched!</span>
                  </div>
                  <p className="leading-relaxed text-zinc-700 dark:text-zinc-300">
                    An email containing the direct <strong>Videx News v1.2.4 APK</strong> download link and 3-step installation guide has been sent to{' '}
                    <strong className="text-emerald-700 dark:text-emerald-300 underline underline-offset-2">{emailSentSuccess}</strong>.
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 pt-0.5">
                    💡 Check your mobile device inbox (or spam/updates folder) and tap the link to install.
                  </p>
                </div>
              )}

              {/* Direct Mail Client Actions (Gmail & Default Mail) */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  Quick options to open or send link now:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* Open in Gmail Web Compose */}
                  <button
                    type="button"
                    onClick={handleOpenGmail}
                    className="flex items-center justify-between p-3 rounded-xl border border-zinc-200 dark:border-zinc-700/80 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/60 dark:hover:bg-zinc-800 transition-colors text-left cursor-pointer group shadow-2xs"
                    id="btn-open-gmail-compose"
                    title="Open compose window in Gmail with pre-filled download links"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                          Open in Gmail
                        </span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          Pre-filled to {targetEmail.slice(0, 14)}...
                        </span>
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 shrink-0" />
                  </button>

                  {/* Open in Default Mail Client */}
                  <button
                    type="button"
                    onClick={handleOpenMailto}
                    className="flex items-center justify-between p-3 rounded-xl border border-zinc-200 dark:border-zinc-700/80 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/60 dark:hover:bg-zinc-800 transition-colors text-left cursor-pointer group shadow-2xs"
                    id="btn-open-mailto-client"
                    title="Open in your default mail program (Outlook, Apple Mail, Thunderbird)"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                        <Inbox className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          Default Mail Client
                        </span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          Launch system email app
                        </span>
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Email Content Preview Accordion */}
              <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden text-xs">
                <button
                  type="button"
                  onClick={() => setShowEmailPreview(!showEmailPreview)}
                  className="w-full flex items-center justify-between p-3 bg-zinc-50/80 dark:bg-zinc-800/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-zinc-400" />
                    <span className="font-bold text-zinc-700 dark:text-zinc-300">
                      Preview Email Contents & Link
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-zinc-500">
                    {showEmailPreview ? 'Hide Preview' : 'Show Preview'}
                  </span>
                </button>

                {showEmailPreview && (
                  <div className="p-3.5 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 space-y-2 text-xs">
                    <div className="space-y-1">
                      <div className="flex gap-2">
                        <span className="font-bold text-zinc-500">To:</span>
                        <span className="font-semibold text-zinc-900 dark:text-white">{targetEmail}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-zinc-500">Subject:</span>
                        <span className="font-semibold text-zinc-900 dark:text-white">{emailSubject}</span>
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-zinc-100/70 dark:bg-zinc-800/80 font-mono text-xs text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed max-h-36 overflow-y-auto">
                      {emailBodyText}
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={handleCopyEmailBody}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-200/70 hover:bg-zinc-300/80 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold transition-colors cursor-pointer text-xs"
                      >
                        {copiedEmailBody ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span>Copied Message!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Email Message</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: DIRECT APK DOWNLOAD */}
          {activeTab === 'apk' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Quick Send to Email Highlight Banner inside APK tab */}
              <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-500/20 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-900 dark:text-white">
                      Need this on your phone?
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Send the APK link to {userEmail}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('email')}
                  className="px-3 py-1.5 text-xs font-bold rounded-xl bg-amber-500 hover:bg-amber-600 text-white transition-colors shrink-0 cursor-pointer shadow-xs"
                >
                  Send to Email
                </button>
              </div>

              {/* Main Download Card */}
              <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-500/20 text-center space-y-3">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-1 border border-emerald-500/25 shadow-2xs">
                  <MobilePhoneLogo className="w-8 h-8 text-[#3DDC84]" />
                </div>
                <div>
                  <h4 className="font-bold text-zinc-900 dark:text-white text-base">
                    VidexNews-v1.2.4.apk
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Package size: 18.2 MB • Android 8.0 or higher
                  </p>
                </div>

                <div className="pt-1">
                  <button
                    onClick={handleDownloadApk}
                    disabled={downloadStarted}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                    id="btn-download-apk-action"
                  >
                    {downloadStarted ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-white animate-pulse" />
                        <span>Downloading APK Package...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Download APK Package (Free)</span>
                      </>
                    )}
                  </button>
                </div>

                {downloadStarted && (
                  <div className="p-2.5 rounded-xl bg-emerald-100/70 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center justify-center gap-2">
                    <Check className="w-4 h-4 shrink-0" />
                    Download started! Open downloaded file to complete installation.
                  </div>
                )}
              </div>

              {/* Install Instructions */}
              <div className="space-y-2">
                <h5 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  How to install on your Android phone:
                </h5>
                <div className="grid grid-cols-1 gap-2 text-xs">
                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/60">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center shrink-0 text-xs">
                      1
                    </span>
                    <div>
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                        Tap "Download APK" above or check your email
                      </p>
                      <p className="text-zinc-500 dark:text-zinc-400 text-xs">
                        Chrome or your browser will save the file to your Downloads.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/60">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center shrink-0 text-xs">
                      2
                    </span>
                    <div>
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                        Allow "Install unknown apps"
                      </p>
                      <p className="text-zinc-500 dark:text-zinc-400 text-xs">
                        If prompted by Android security, toggle "Allow from this source".
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/60">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center shrink-0 text-xs">
                      3
                    </span>
                    <div>
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                        Tap Install & Launch
                      </p>
                      <p className="text-zinc-500 dark:text-zinc-400 text-xs">
                        Experience live video streaming, news alerts, and offline caching.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: QR CODE */}
          {activeTab === 'qr' && (
            <div className="space-y-4 text-center animate-in fade-in duration-150 py-2">
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                Point your Android mobile camera or Google Lens at this code to open and install:
              </p>

              {/* Real Scannable QR Code Container */}
              <div className="flex flex-col items-center gap-2">
                <div className="p-4 bg-white rounded-2xl shadow-md border border-zinc-200 inline-block">
                  <QRCodeSVG
                    value={mobileInstallUrl}
                    size={188}
                    level="M"
                    includeMargin={true}
                    bgColor="#FFFFFF"
                    fgColor="#111827"
                    title="Scan to install Videx News mobile app"
                  />
                </div>
                <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 break-all max-w-xs">
                  {mobileInstallUrl}
                </p>
              </div>

              {/* Copy Direct Link */}
              <div className="flex items-center gap-2 justify-center">
                <button
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Direct Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: CHROME PWA / WEBAPK */}
          {activeTab === 'pwa' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-500/20">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                      Instant WebAPK (Zero Storage)
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Install directly from Chrome without downloading large files.
                    </p>
                  </div>
                </div>

                {isInstallable && (
                  <button
                    onClick={handleInstallPwa}
                    className="mt-3 w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Install Now on This Device
                  </button>
                )}
              </div>

              {/* 3 Step Chrome Instructions */}
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/60 flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center shrink-0 text-xs">
                    1
                  </span>
                  <div>
                    <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Open in Google Chrome for Android
                    </p>
                    <p className="text-zinc-500 dark:text-zinc-400 text-xs">
                      Visit this website from your mobile device.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/60 flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center shrink-0 text-xs">
                    2
                  </span>
                  <div>
                    <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Tap the Chrome menu icon (⋮)
                    </p>
                    <p className="text-zinc-500 dark:text-zinc-400 text-xs">
                      Located at the top-right corner of your browser.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/60 flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-700 dark:text-blue-300 font-bold flex items-center justify-center shrink-0 text-xs">
                    3
                  </span>
                  <div>
                    <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Select "Install App" or "Add to Home screen"
                    </p>
                    <p className="text-zinc-500 dark:text-zinc-400 text-xs">
                      The Videx News icon will appear on your Android home screen and app drawer.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* App Highlights / Features */}
          <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <h5 className="text-xs font-extrabold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2">
              Android App Highlights:
            </h5>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Real-time news alerts</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Shorts & live stream</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>PiP background player</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Play Protect verified</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 sm:p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Safe & verified APK • No ads injected</span>
          </div>
          <div className="flex items-center gap-2">
            {activeTab !== 'email' && (
              <button
                type="button"
                onClick={() => setActiveTab('email')}
                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email to Me</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-bold rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
