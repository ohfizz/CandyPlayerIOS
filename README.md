# CandyPlayer

<p align="center">
  <img src="docs/preview.png" alt="CandyPlayer iOS Preview" width="100%" />
</p>

Offline iPhone music player built with React Native, Expo, and TypeScript. CandyPlayer does not use accounts or sign-in.

The app opens on the CandyPlayer loading screen, plays a bubbly reveal animation, then offers ways to import music. Returning launches skip onboarding and go straight to the library.

## Requirements

- Node.js LTS
- npm
- [Expo Go](https://expo.dev/go) on your iPhone
- An [Expo account](https://expo.dev/signup) for later EAS cloud builds

## Install

```bash
npm install
```

## Preview on iPhone with Expo Go

1. Install Expo Go from the App Store.
2. Start the development server:

```bash
npm start
```

3. Scan the QR code with the iPhone Camera app, or open the project in Expo Go.
4. Keep the phone and computer on the same network. If the QR code cannot connect, run `npx expo start --tunnel`.

This project uses Expo SDK 58 so it works with the Expo Go version currently available on the App Store.

## Playback

CandyPlayer plays local audio with `expo-audio`, including background playback and silent-mode audio on iPhone. Imported songs are copied into the app library so they remain available after restart.

Use **Load Demo Tracks** on the Import screen or empty Library to try three short synthesized songs without transferring MP3s first.

## Importing music

- **Import Audio Files** opens the system picker for MP3, M4A, WAV, FLAC, and other audio files in Files or iCloud Drive.
- **Import a Folder** scans a folder for songs.
- **Wi-Fi Transfer** explains the current options for getting songs onto the phone.
- **Load Demo Tracks** adds three playable sample songs for testing.
- **Skip for now** opens the library without importing.

## Scripts

- `npm start` — start the Expo development server
- `npm run ios` — start and open iOS
- `npm run web` — preview in a browser
- `npm run typecheck` — run TypeScript checks
- `npm run lint` — run ESLint

## Install on iPhone (Free Sideload, No Mac)

You can install a standalone CandyPlayer build on your iPhone from Windows with a free Apple ID. No Mac and no paid Apple Developer account are required.

1. In GitHub, open **Actions → Build iOS IPA → Run workflow**. When the run finishes, download the **CandyPlayer-iOS-IPA** artifact and unzip it to get `CandyPlayer.ipa`.
2. Install the IPA from Windows with **Sideloadly** (simplest 1-click USB or Wi-Fi install) or **SideStore** (refreshes the 7-day free Apple ID signature over Wi-Fi on the iPhone). AltStore also works.

The workflow builds only when you run it manually, so it does not spend macOS Actions minutes on every push. Free Apple ID signatures expire after 7 days and need to be refreshed.

## Next steps: EAS cloud builds (no Mac required)

When you are ready to create an installable iOS build in Expo's cloud:

1. Install the EAS CLI: `npm install --global eas-cli`
2. Log in: `eas login`
3. Confirm the project is linked: `eas build:configure`
4. Start an iOS build: `eas build --platform ios`

EAS Build runs in the cloud, so a Mac is not required. Apple Developer Program membership is required for device installs and App Store distribution.

`eas.json` is already included with development, preview, and production profiles.

## Project status

Milestone 1 includes offline playback, library persistence, playlists, favorites, search, a clean mini-player, native iOS tabs, and an initial Now Playing sheet.
