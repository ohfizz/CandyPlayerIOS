# CandyPlayer

iPhone music player built with React Native, Expo, and TypeScript.

This repository is the starter project. The first screen shows the CandyPlayer logo on a dark background. Playback, library, and player controls come later.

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

## Scripts

- `npm start` — start the Expo development server
- `npm run ios` — start and open iOS
- `npm run web` — preview in a browser
- `npm run typecheck` — run TypeScript checks
- `npm run lint` — run ESLint

## Next steps: EAS cloud builds (no Mac required)

When you are ready to create an installable iOS build in Expo's cloud:

1. Install the EAS CLI: `npm install --global eas-cli`
2. Log in: `eas login`
3. Confirm the project is linked: `eas build:configure`
4. Start an iOS build: `eas build --platform ios`

EAS Build runs in the cloud, so a Mac is not required. Apple Developer Program membership is required for device installs and App Store distribution.

`eas.json` is already included with development, preview, and production profiles.

## Project status

Starter setup only. Music player features will be added next.
