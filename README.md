<div align="center">
  <img src="assets/icon.png" alt="Tomora hourglass logo" width="120" />

  <h1>Tomora — Digital Memory Vault</h1>
  <p><strong>Preserve today. Rediscover tomorrow.</strong></p>
  <p>A mobile application for preserving personal memories and creating digital time capsules.</p>

  <img src="https://img.shields.io/badge/React_Native-0.88.2-61DAFB?logo=react&logoColor=white" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo-SDK_58-111827?logo=expo" alt="Expo" />
  <img src="https://img.shields.io/badge/Firebase-Authentication_%26_Firestore-FFCA28?logo=firebase" alt="Firebase" />
  <img src="https://img.shields.io/badge/Version-1.0.0-8B6BFF" alt="Version" />
</div>

## Overview

Tomora is a personal digital memory vault developed for the Advanced Mobile Development (AMD) coursework. It helps users record meaningful experiences, organize them into categories, attach photographs and preserve messages for a future opening date. Unlike a conventional notes application, Tomora combines memory management with a time-based rediscovery experience.

The application uses a cross-platform React Native codebase with Expo, Firebase authentication and cloud persistence. The standalone Android APK is the tested distribution target.

## Features

| Feature | Description |
| --- | --- |
| Authentication | Email/password registration, login, password reset, persistent sessions and logout. |
| Memory management | Create, view, edit and delete memories with a title, story, date and category, including custom categories. |
| Photo attachments | Select or capture one photo per memory, compressed to JPEG with a maximum size of 450 KiB. |
| Time capsules | Create, edit and delete capsules containing messages and linked memories; choose a future opening date using a custom calendar. |
| Capsule lifecycle | Locked, available and opened states, countdowns and an opening experience. |
| Search and filters | Search capsules and filter them by lifecycle status. |
| Memory timeline | Browse memories and capsule events chronologically with month/year filtering. |
| Insights | View category distribution, six-month memory activity, photo counts, capsule status totals and the next scheduled opening. |
| Reminders | Optional local notifications for upcoming capsule openings on supported mobile devices. |
| Profile | Manage the display name, view vault totals and sign out. |
| Aurora Glass UI | Dark aurora gradients, translucent cards, floating navigation, blur effects and parallax scrolling. |

## Screens and navigation

The authentication stack contains Welcome, Login and Register screens. Authenticated users enter a five-tab navigator:

| Tab | Purpose |
| --- | --- |
| Home | Vault overview, capsule countdowns and shortcuts to Timeline and Insights. |
| Memories | Browse and manage saved memories. |
| Create | Create or edit a memory. |
| Capsules | Manage and open time capsules. |
| Profile | Account information and reminder preferences. |

Timeline and Insights are additional stack screens accessible from Home.

<!-- Add actual app screenshots here after capturing them from the final APK.
Suggested paths: docs/screenshots/home.png, memories.png, capsules.png, insights.png.
-->

## Technology stack

| Technology | Role |
| --- | --- |
| JavaScript / React 19.3 | Application logic and components |
| React Native 0.88.2 | Cross-platform mobile UI |
| Expo SDK 58 | Development tooling and native APIs |
| React Navigation 7 | Native stack and bottom-tab navigation |
| Redux Toolkit 2 | Account-scoped vault records and request status |
| Firebase JS SDK 13 | Authentication and Cloud Firestore |
| AsyncStorage | Native authentication persistence, account preferences and legacy migration |
| Expo Image Picker / Image Manipulator | Photo capture, selection and compression |
| Expo Notifications | Local capsule reminders |
| Expo Blur / Linear Gradient / Reanimated | Glass effects, gradients and animation |
| EAS Build | Android development and standalone APK builds |
| Node.js test runner | Automated utility tests |

## Architecture

```mermaid
flowchart TD
    UI[React Native screens and components] --> NAV[React Navigation]
    UI --> ADAPTER[Account storage adapter]
    ADAPTER --> VAULT[Vault service]
    ADAPTER --> REDUX[Redux Toolkit store]
    ADAPTER --> LOCAL[AsyncStorage]
    VAULT --> DB[Cloud Firestore]
    UI --> AUTH[Firebase Authentication]
    AUTH --> ADAPTER
    UI --> MEDIA[Media service]
    MEDIA --> DB
    UI --> REM[Reminder service]
    REM --> LOCAL
    REM --> NOTIF[Device notifications]
```

The account storage adapter provides a familiar storage interface while routing memories and capsules to Firestore. Redux records cloud results and request status; individual screens retain local form and presentation state. Firestore transactions and revision checks help detect conflicting changes. Account-specific legacy local records can be migrated once, with local backups retained.

### Project structure

```text
TimeCapsule/
├── assets/          # Logo and platform image assets
├── components/      # Shared UI, glass cards, navigation and reminders
├── constants/       # Aurora Glass design tokens
├── features/        # Redux store
├── navigation/      # Authentication stack and main tabs
├── screens/         # Application screens
├── services/        # Firebase, vault, media and reminder services
├── tests/           # Automated tests
├── utils/           # Storage, lifecycle, timeline and insights utilities
├── App.js           # Root application
├── app.json         # Expo application configuration
├── eas.json         # EAS build profiles
├── firestore.rules
├── firestore.free-media.rules
└── package.json
```

### Firestore data model

```text
users/{uid}
├── memories/{memoryId}
├── capsules/{capsuleId}
├── photos/{photoId}
└── vaultMeta/{metadataId}
```

- **Memory:** ID, title, story, category, recorded date, creation time and optional photo reference.
- **Capsule:** ID, title, message, opening date, creation time, opened status, optional opening timestamp and linked memory IDs.
- **Photo:** JPEG content type and Base64 image data stored in a separate document.
- **Vault metadata:** Collection revisions and migration metadata.

Memory dates retain their existing `DD/MM/YYYY` representation; capsule opening dates use ISO date strings.

## UI/UX design — Aurora Glass

The interface uses dimmed aurora lighting and high-contrast actions. Gold is reserved for capsules ready to open.

| Token | Color |
| --- | --- |
| Background | `#070514` |
| Secondary background | `#0E0B2A` |
| Violet | `#8B6BFF` |
| Magenta | `#E64FD0` |
| Cyan | `#4FD8F0` |
| Light violet | `#B9A8FF` |
| Ready to open | `#FFC857` |
| Success | `#5FD9A8` |
| Danger | `#FF7A90` |

## Getting started

### Prerequisites

- Node.js and npm compatible with Expo SDK 58 (the project was developed using Node.js 26.15.0).
- Git and a Firebase project.
- Android device or emulator for mobile testing.
- Expo account and EAS CLI access for cloud builds.

### 1. Install dependencies

Clone or download this repository, open a terminal in the project root, and run:

```bash
npm ci
```

### 2. Configure Firebase

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Register a Web app and obtain its Firebase client configuration.
3. Enable Email/Password under Authentication → Sign-in method.
4. Create a Cloud Firestore database.
5. Publish the photo-enabled rules from `firestore.free-media.rules` in Firestore → Rules. Review the rules before deploying them to an existing database. The older `firestore.rules` alone does not provide the photo permissions required by this version.
6. Create a `.env.local` file in the project root:

```dotenv
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
```

Use values from your own Firebase project. These are public client configuration values, not service account credentials. Do not commit `.env.local`, private keys or signing credentials.

### 3. Run the application

For the full native experience, create and install a development build:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile development
```

If using your own Expo account, link the project to your own EAS project first; the existing project ID belongs to the original project.

After installing the development APK, start Metro:

```bash
npx expo start --dev-client
```

Open the development app and connect to Metro. Native blur and notification behavior may differ in Expo Go; a development build is recommended.

## Standalone Android APK

The `preview` profile in `eas.json` produces an internally distributed APK without a development client.

Configure the same four Firebase variables in the EAS **preview** environment before building:

```bash
npx eas-cli@latest env:list --environment preview
```

Use `npx eas-cli@latest env:create --environment preview` to create missing variables as strings. Public Firebase client values can use plaintext visibility.

Build the APK:

```bash
npx eas-cli@latest build --platform android --profile preview
```

Download the APK from the completed EAS build and install it on an Android device. Android may request permission to install apps from the chosen source. The standalone app does not require Metro, but internet access is required for cloud functionality.


### Download Tomora

[![Download APK](https://img.shields.io/badge/Download-Tomora_APK-8B6BFF?style=for-the-badge&logo=android&logoColor=white)](https://expo.dev/accounts/ameesha_777/projects/TimeCapsule/builds/3d129d49-b1e2-48bb-b248-3f2e03123380)

| Application details | Information |
| --- | --- |
| Application | Tomora — Digital Memory Vault |
| Version | 1.0.0 |
| Platform | Android |
| File format | APK |
| Build type | Standalone |
| Metro required | No |

Open the download link, download the APK and install it on your Android device.


## Testing and validation

Run the automated tests and Expo compatibility checks:

```bash
node --test
npx expo install --check
npx expo-doctor
```

| Test file | Coverage area |
| --- | --- |
| `capsuleLifecycle.test.mjs` | Capsule status and record validation |
| `insights.test.mjs` | Vault statistics |
| `photo.test.mjs` | Photo validation and size limits |
| `reminderPlan.test.mjs` | Reminder scheduling and cancellation planning |
| `timeline.test.js` | Timeline construction and filtering |

Project development validation included authentication, memory and capsule CRUD, date selection, account isolation, photo attachments, reminder delivery and data persistence. The developer reported successful automated checks and a standalone Android build, with all nine final APK verification items completed. Expo Doctor reported 20/20 checks passed during final preparation.

## Security and privacy

- Firebase Authentication identifies each account.
- Firestore rules restrict vault documents to the authenticated owner.
- Photo creation rules restrict document fields, content type, ID format and Base64 size.
- Redux session state is cleared when the authenticated account changes.
- Local preferences are namespaced by account ID.
- Notification content does not expose private capsule messages.
- Local environment files and signing credentials are excluded through `.gitignore`.

## Known limitations and future improvements

- Capsule time locking is enforced by application logic using device time. It is not cryptographic or server-enforced time locking.
- Cloud reads and writes require connectivity; full offline synchronization is not implemented.
- Photos are limited to one compressed JPEG per memory and stored in Firestore rather than object storage.
- Reminders are local to the device and subject to operating system permissions and scheduling behavior.
- Redux integration is hybrid rather than fully Redux-driven.
- Native blur and visual effects may vary by device and Android version.
- Android is the verified release target; iOS and web release behavior has not been independently validated.

Future work could include server-enforced opening dates, encrypted capsule content, offline synchronization, expanded media support and broader platform testing.

## Coursework and credits

- **Module:** Advanced Mobile Development (AMD)
- **Project:** Tomora — Digital Memory Vault
- **Version:** 1.0.0
- **Developer:** Original project maintainer

The repository includes the Expo MIT license notice in `LICENSE`. See that file for the existing copyright and license text.

