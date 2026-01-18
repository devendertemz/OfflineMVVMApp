# OfflineMVVMApp

## Project Overview

This app is a simple Post Management system built with React Native, using **MVVM architecture**. It supports:

- Creating, updating, and viewing posts.
- Offline-first functionality with SQLite local storage.
- Automatic synchronization with a remote server when internet is available.
- Deep linking to navigate directly to a specific post.
- Sync status indication for posts (SYNCED / PENDING).

**Folder Descriptions:**

- `models/database/` – Handles local SQLite storage for offline support.
- `models/services/` – Handles network requests to backend APIs.
- `navigation/` – Configures app navigation and deep linking.
- `utils/` – Shared utilities for alerts, logging, network checks, and constants.
- `View/components/` – Reusable UI components used across multiple screens.
- `View/screens/` – Individual screens that users interact with.
- `View/screens/PostViewModel.js` – Handles data binding, offline-first logic, and communicates between UI and database/API.

---

## How to Run

### 1. Install Dependencies

```bash
npm install
```

### 2. Run on Android

```bash
npx react-native run-android
```

### 3. Run on iOS

```bash
npx react-native run-ios
```

> Ensure your emulator or physical device is connected.

---

## Deep Link Testing

### Android

```bash
adb shell am start -W -a android.intent.action.VIEW -d "myapp://post/5" com.yourappname
```

### iOS

```bash
xcrun simctl openurl booted "myapp://post/5"
```

**Expected Behavior:**

- App opens.
- Navigates to `PostDetailScreen`.
- Loads post with ID 5 from local DB.
- If not found locally and online, fetches from API, saves locally, then displays.

---

## Offline & Sync Testing

### Creating/Editing Posts Offline

1. Turn off internet.
2. Create or edit a post.
3. Post will be saved locally with `syncStatus: PENDING`.
4. You will see the `PENDING` status indicator in the Post Detail or Home screen.

### Synchronization When Internet is Restored

1. Turn on internet.
2. The app automatically attempts to sync all posts with `syncStatus: PENDING`.
3. Once synced, `syncStatus` updates to `SYNCED`.

---

**Note:** Deep linking, offline storage, and automatic sync provide a seamless user experience even with intermittent connectivity.
