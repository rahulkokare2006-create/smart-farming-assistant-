# Android APK Packaging Guide (Capacitor)

This React 19 + Vite project is pre-configured to be packaged into a native Android application (APK) using **Capacitor**.

---

## 1. Prerequisites

- **Node.js**: v18 or later
- **Android Studio**: Installed with Android SDK (API Level 33+)
- **Java Development Kit (JDK)**: JDK 17 or later

---

## 2. Step-by-Step Build Instructions

### Step 1: Install Capacitor CLI & Core
Run the following commands in the root directory:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
```

### Step 2: Initialize Capacitor
Initialize Capacitor with the existing `capacitor.config.json`:

```bash
npx cap init "Smart Farming Assistant" com.smartfarming.assistant --web-dir dist
```

### Step 3: Build Production Web Assets
Build the production bundle of the React application:

```bash
npm run build
```

### Step 4: Add Android Native Platform
Add the Android platform folder to the project:

```bash
npx cap add android
```

### Step 5: Sync Assets with Android Studio Project
Sync the compiled `dist/` web assets into the Android native shell:

```bash
npx cap sync android
```

### Step 6: Open & Build APK in Android Studio
Launch Android Studio with the project:

```bash
npx cap open android
```

In Android Studio:
1. Wait for Gradle sync to complete.
2. Go to **Build** ➔ **Build Bundle(s) / APK(s)** ➔ **Build APK(s)**.
3. The generated `.apk` file will be saved in `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## 3. Important Network Configuration for Local Wi-Fi

Inside an Android app:
- `localhost` points to the **Android device itself**, NOT your computer or Raspberry Pi.
- Always enter the **Raspberry Pi's LAN IP address** (e.g. `http://192.168.1.50:5000`) in the app's **Settings** panel.
- Ensure the Android phone and Raspberry Pi are connected to the same Wi-Fi router.
- `cleartext: true` is enabled in `capacitor.config.json` so HTTP requests to LAN IPs (`192.168.x.x`) are allowed without SSL certificate requirements during local field demos.
