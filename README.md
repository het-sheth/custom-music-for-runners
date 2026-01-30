# StrideSync

**AI-Powered Running Playlists Matched to Your Pace**

StrideSync connects to your Garmin account, analyzes your running performance, and generates personalized playlists where every track's BPM is optimized for your cadence.

---

## Features

- **Garmin Integration** — Sync your running activities automatically
- **Smart BPM Matching** — Algorithm calculates optimal BPM from your pace and cadence
- **Progressive Playlists** — Warmup → Peak → Cooldown BPM structure
- **Audio Playback** — Play tracks directly in the app
- **Cross-Platform** — iOS, Android, and Web support

---

## How It Works

1. **Connect Garmin** — Authenticate and sync your running history
2. **Analyze Performance** — We calculate your average pace, cadence, and optimal BPM range
3. **Customize Playlist** — Select genres, mood, target pace, and duration
4. **Generate & Play** — Get a BPM-optimized playlist and hit play

---

## Project Structure

```
stridesync/
├── mobile/                         # React Native (Expo) Mobile App
│   ├── src/
│   │   ├── screens/
│   │   │   ├── OnboardingScreen.tsx      # Garmin auth flow
│   │   │   ├── ActivityFeedScreen.tsx    # Running activity list
│   │   │   ├── PreferencesScreen.tsx     # Playlist generator + player
│   │   │   ├── PlaylistsScreen.tsx       # Saved playlists
│   │   │   └── ProfileScreen.tsx         # User stats & settings
│   │   ├── services/
│   │   │   ├── RunningAnalysisService.ts # Pace/cadence analysis
│   │   │   └── PlaylistService.ts        # BPM-matched track generation
│   │   ├── store/
│   │   │   ├── useActivityStore.ts       # Synced activities
│   │   │   ├── useAnalysisStore.ts       # Runner analysis results
│   │   │   ├── usePlaylistStore.ts       # Generated playlists
│   │   │   └── usePreferencesStore.ts    # User preferences
│   │   ├── components/common/            # Button, Card, Chip, Header
│   │   ├── navigation/                   # Bottom tab navigator
│   │   ├── theme/                        # Colors, typography, spacing
│   │   └── types/                        # TypeScript interfaces
│   ├── App.tsx                     # Entry point
│   └── package.json
│
├── api/                            # Vercel Serverless Backend (optional)
│   ├── coach.ts                    # AI performance analysis
│   ├── music.ts                    # Music generation endpoint
│   └── health.ts                   # Health check
│
└── vercel.json                     # Deployment config
```

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/het-sheth/custom-music-for-runners.git
cd custom-music-for-runners/mobile
npm install
```

### 2. Run the App

```bash
npx expo start
```

- Press `w` for web browser
- Scan QR code with Expo Go app for mobile

---

## App Flow

### Onboarding
1. Welcome screen with feature overview
2. Garmin Connect authentication
3. Activity sync with progress indicator
4. Ready to generate playlists

### Generate Playlist
1. Select music genres (Electronic, Rock, Hip-Hop, Pop, etc.)
2. Choose mood (Energetic, Motivational, Intense, etc.)
3. Set target pace and playlist duration
4. Watch progress steps animate
5. Play tracks with tap-to-play controls

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React Native (Expo SDK 54) |
| Language | TypeScript |
| State | Zustand |
| Navigation | React Navigation (Bottom Tabs) |
| Audio | expo-av |
| Styling | React Native StyleSheet |
| Backend | Vercel Serverless Functions |

---

## BPM Algorithm

The playlist generator uses pace-to-BPM conversion:

```
Target BPM = Cadence × Multiplier

Where:
- Cadence ≈ 180 steps/min (typical runner)
- Fast pace (< 5:00/km) → BPM 175-185
- Medium pace (5:00-6:30/km) → BPM 165-175
- Slow pace (> 6:30/km) → BPM 150-165
```

Playlists follow a progression curve:
- **Warmup (0-15%)**: 90-95% of target BPM
- **Main (15-85%)**: 100-105% of target BPM
- **Cooldown (85-100%)**: Gradual decrease

---

## Environment Variables

### Mobile App (optional)

Create `mobile/.env`:

```
EXPO_PUBLIC_API_URL=https://your-backend.vercel.app
```

### Backend (optional)

Set in Vercel dashboard:

| Variable | Description |
|----------|-------------|
| `MINIMAX_API_KEY` | MiniMax Text API for AI analysis |
| `MINIMAX_MUSIC_API_KEY` | MiniMax Music API for generation |

---

## Running Without Backend

The app works fully offline with:
- Sample activity data during onboarding
- Local BPM calculation algorithm
- Sample audio tracks for playback

No API keys required for demo!

---

## License

MIT

---

## Links

- **GitHub**: https://github.com/het-sheth/custom-music-for-runners
- **Expo**: https://expo.dev
- **Vercel**: https://vercel.com
