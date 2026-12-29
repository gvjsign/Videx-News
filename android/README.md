# Videx News Android Application

Production-ready Native Android project for Videx News with hardware-accelerated WebView, swipe-to-refresh, full-screen video, camera & video upload support, geolocation, and deep links.

---

## 🚀 How to Build & Run the Android App

### Option A: Open with Android Studio (Recommended)
1. Download or clone this repository.
2. Launch **Android Studio**.
3. Click **Open** and select the `/android` folder.
4. Allow Gradle to sync dependencies automatically.
5. Select an Emulator or plug in an Android phone with USB debugging enabled.
6. Click the **Run** button (Green Play Icon) or press `Shift + F10`.

---

### Option B: Build APK via Command Line (Terminal)

#### 1. Generate Debug APK:
```bash
cd android
./gradlew assembleDebug
```
The compiled APK will be generated at:
`android/app/build/outputs/apk/debug/app-debug.apk`

You can transfer this `.apk` directly to any Android phone and install it!

#### 2. Generate Release APK / Google Play AAB:
```bash
./gradlew bundleRelease
```
The Google Play Bundle will be generated at:
`android/app/build/outputs/bundle/release/app-release.aab`

---

## 📦 Features Included in the Android Code:
- **Fast Hardware-Accelerated WebView**: High-FPS video streaming, smooth scrolling, and instant navigation.
- **Swipe-to-Refresh**: Pull down on any screen to refresh breaking news feeds.
- **Native File Chooser**: Enables recording & uploading news videos and shorts directly from camera or device gallery.
- **HTML5 Fullscreen Video**: Tap full screen on any video to enter seamless immersive landscape playback.
- **Location Permissions**: Enables localized news discovery based on device state/district.
- **External App Intent Routing**: Automatically launches WhatsApp, Phone, or Maps when clicking respective links.
- **Deep Linking**: Opens `https://videxnews.com/*` URLs directly inside the native app.

---

## 🌐 Instant Web Installation (PWA / TWA):
On any Android phone, you can also open Videx News in Google Chrome and tap **"Install App"** or **"Add to Home Screen"** to run it fullscreen with offline caching!
