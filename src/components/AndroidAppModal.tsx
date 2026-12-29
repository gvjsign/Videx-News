import React, { useState } from 'react';
import {
  Smartphone,
  Download,
  Check,
  Copy,
  X,
  ExternalLink,
  ShieldCheck,
  WifiOff,
  Bell,
  Play,
  Code2,
  Terminal,
  Sparkles,
  Layers,
  ChevronRight
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AndroidAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AndroidAppModal: React.FC<AndroidAppModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isAndroid, triggerInstall } = usePWAInstall();
  const [activeTab, setActiveTab] = useState<'install' | 'native-code' | 'guide'>('install');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      await triggerInstall();
    }
  };

  const sampleKotlinCode = `package com.videxnews.app

import android.os.Bundle
import android.webkit.*
import androidx.appcompat.app.AppCompatActivity
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView
    private lateinit var swipeRefresh: SwipeRefreshLayout

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        swipeRefresh = findViewById(R.id.swipeRefreshLayout)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            setGeolocationEnabled(true)
        }

        webView.webViewClient = WebViewClient()
        swipeRefresh.setOnRefreshListener { webView.reload() }

        webView.loadUrl("https://videxnews.app")
    }
}`;

  const gradleCode = `// android/app/build.gradle
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.videxnews.app"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.videxnews.app"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
    }
}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200"
      id="android-app-modal-backdrop"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-zinc-950 border border-zinc-800 text-white shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        id="android-app-modal-container"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="relative p-5 sm:p-6 pb-4 border-b border-zinc-800/80 bg-gradient-to-r from-red-950/40 via-zinc-900 to-zinc-950">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-600 to-amber-600 p-0.5 shadow-lg shadow-red-900/30 flex items-center justify-center shrink-0">
              <div className="w-full h-full rounded-[14px] bg-zinc-950 flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-red-500" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                  Videx News for Android
                </h2>
                <span className="px-2 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Ready v1.0
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
                Install directly on your phone or build the native Kotlin Android Studio project.
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-5">
            <button
              type="button"
              onClick={() => setActiveTab('install')}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'install'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-zinc-900/80 text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Instant Install (PWA)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('native-code')}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'native-code'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-zinc-900/80 text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>Android Studio Code</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'guide'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-zinc-900/80 text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span>APK Build Guide</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          {activeTab === 'install' && (
            <div className="space-y-6">
              {/* Main Action Banner */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-zinc-950 border border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <h3 className="font-bold text-white text-base">
                      {isInstalled
                        ? 'Videx News is Installed on this Device!'
                        : 'One-Tap Install to Android Home Screen'}
                    </h3>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 max-w-md">
                    No Google Play Store account needed. Launches in full-screen standalone mode with offline video caching and instant loading.
                  </p>
                </div>

                <div className="shrink-0 w-full sm:w-auto">
                  {isInstalled ? (
                    <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-bold">
                      <Check className="w-4 h-4" />
                      <span>App Active on Device</span>
                    </div>
                  ) : isInstallable ? (
                    <button
                      type="button"
                      onClick={handleInstallClick}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm transition-all shadow-md active:scale-95 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Install App Now</span>
                    </button>
                  ) : (
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-semibold">
                        <Smartphone className="w-3.5 h-3.5 text-amber-400" />
                        <span>Chrome: Menu (⋮) → Install</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Scan QR Code Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 flex flex-col sm:flex-row items-center gap-5">
                <div className="p-2.5 bg-white rounded-2xl shadow-md shrink-0">
                  <QRCodeSVG
                    value={`${typeof window !== 'undefined' ? window.location.origin : 'https://videxnews.com'}/?install=app`}
                    size={132}
                    level="M"
                    includeMargin={true}
                    bgColor="#FFFFFF"
                    fgColor="#111827"
                    title="Scan to install Videx News mobile app"
                  />
                </div>
                <div className="space-y-1.5 text-center sm:text-left">
                  <h4 className="text-sm font-bold text-white">Scan with Your Phone Camera</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Point your Android or iPhone camera at this QR code to open Videx News directly on your mobile device and add it to your home screen.
                  </p>
                  <p className="text-[11px] font-mono text-zinc-500 break-all">
                    {`${typeof window !== 'undefined' ? window.location.origin : 'https://videxnews.com'}/?install=app`}
                  </p>
                </div>
              </div>

              {/* Android Highlights Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-red-500/10 text-red-400 shrink-0">
                    <Play className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Full-Screen Video & Shorts</h4>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Hardware-accelerated 4K playback and immersive vertical Shorts feed.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
                    <WifiOff className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Offline Caching</h4>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Read news articles and browse cached channels even without cellular reception.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Breaking News Broadcasts</h4>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Receive instant audio chimes and regional alerts from subscribed channels.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Direct Camera Reporting</h4>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Citizens can record and upload live ground reports directly from device camera.
                    </p>
                  </div>
                </div>
              </div>

              {/* Instructions on Android Chrome */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  How to install on Android Chrome:
                </h4>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-zinc-300">
                  <li>Open <strong>Google Chrome</strong> on your Android smartphone or tablet.</li>
                  <li>Tap the <strong>three dots (⋮)</strong> menu in the upper-right corner.</li>
                  <li>Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</li>
                  <li>The Videx News icon will appear on your home screen and app drawer!</li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'native-code' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-white text-sm">
                    Complete Android Studio Kotlin Codebase Included
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Located in the <code className="text-red-400 font-mono">/android</code> project directory.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(sampleKotlinCode, 'kotlin')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  {copiedKey === 'kotlin' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Kotlin Code</span>
                    </>
                  )}
                </button>
              </div>

              {/* Code Snippet Box */}
              <div className="rounded-2xl border border-zinc-800 bg-black/60 p-4 font-mono text-xs overflow-x-auto text-zinc-300 max-h-72">
                <pre>{sampleKotlinCode}</pre>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-zinc-400">android/app/build.gradle</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(gradleCode, 'gradle')}
                    className="inline-flex items-center gap-1 text-xs text-red-400 hover:underline cursor-pointer"
                  >
                    {copiedKey === 'gradle' ? 'Copied!' : 'Copy Gradle'}
                  </button>
                </div>
                <pre className="font-mono text-xs text-zinc-300 overflow-x-auto bg-black/40 p-3 rounded-xl">
                  {gradleCode}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="space-y-4">
              <h3 className="font-bold text-white text-sm">
                Generate Native Android APK & Google Play AAB
              </h3>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5" />
                    Step 1: Open Terminal and navigate to android directory
                  </span>
                  <div className="flex items-center justify-between bg-black/60 px-3.5 py-2 rounded-xl font-mono text-xs text-zinc-200">
                    <code>cd android</code>
                    <button
                      type="button"
                      onClick={() => handleCopy('cd android', 'cmd1')}
                      className="text-zinc-400 hover:text-white"
                    >
                      {copiedKey === 'cmd1' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5" />
                    Step 2: Compile Debug APK
                  </span>
                  <div className="flex items-center justify-between bg-black/60 px-3.5 py-2 rounded-xl font-mono text-xs text-zinc-200">
                    <code>./gradlew assembleDebug</code>
                    <button
                      type="button"
                      onClick={() => handleCopy('./gradlew assembleDebug', 'cmd2')}
                      className="text-zinc-400 hover:text-white"
                    >
                      {copiedKey === 'cmd2' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Output: <code className="text-emerald-400">android/app/build/outputs/apk/debug/app-debug.apk</code>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5" />
                    Step 3: Generate Google Play Store Release Bundle (.aab)
                  </span>
                  <div className="flex items-center justify-between bg-black/60 px-3.5 py-2 rounded-xl font-mono text-xs text-zinc-200">
                    <code>./gradlew bundleRelease</code>
                    <button
                      type="button"
                      onClick={() => handleCopy('./gradlew bundleRelease', 'cmd3')}
                      className="text-zinc-400 hover:text-white"
                    >
                      {copiedKey === 'cmd3' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-zinc-800/80 bg-zinc-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Layers className="w-4 h-4 text-red-500" />
            <span>PWA & Native Kotlin 1.9 + SDK 34 Compatible</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
