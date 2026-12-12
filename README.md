# StrideSync

StrideSync builds a playlist plan around a runner's cadence and target pace. The Expo demo imports [sample activities](mobile/src/screens/OnboardingScreen.tsx) and plays SoundHelix MP3s. The BPM labels describe the plan. The app neither measures nor adjusts the tempo of those recordings.

## A 30-minute run, track by track

Suppose a synthetic runner covered 5 km in 30 minutes at 168 steps per minute. Their average pace was 6:00/km. For the next run they choose 5:40/km, 20 seconds faster per kilometre.

[RunningAnalysisService](mobile/src/services/RunningAnalysisService.ts) adds one beat per minute for every 10 seconds gained per kilometre. With no manual override, the target is **168 + (360 − 340) / 10 = 170 BPM**.

[PlaylistService](mobile/src/services/PlaylistService.ts) rounds 30 / 4 up to eight tracks. It divides each track's zero-based index by eight to get its position `p`, then rounds the result of each formula to a whole BPM.

| Phase | Tracks | Calculation | Planned BPM |
| --- | --- | --- | --- |
| Warmup | 1 and 2 | `170 × (0.90 + 0.33 × p)` at 0 and 1/8 | 153, 160 |
| Main | 3 through 7 | `170 × (1 + 0.05 × Math.random())` per track | 170 to 178 |
| Cooldown | 8 | `170 × (1 − (p − 0.85) × 0.5)` at 7/8 | 168 |

The phase changes at 15% and 85% of the track count. Track lengths vary, so these percentages describe positions in the list.

## Project Structure

```
stridesync/
├── mobile/                         # React Native (Expo) Mobile App
│   ├── src/
│   │   ├── screens/
│   │   │   ├── OnboardingScreen.tsx      # Simulated Garmin sign-in
│   │   │   ├── ActivityFeedScreen.tsx    # Running activity list
│   │   │   ├── PreferencesScreen.tsx     # Playlist generator + player
│   │   │   ├── PlaylistsScreen.tsx       # Saved playlists
│   │   │   └── ProfileScreen.tsx         # User stats & settings
│   │   ├── services/
│   │   │   ├── RunningAnalysisService.ts # Pace/cadence analysis
│   │   │   └── PlaylistService.ts        # Track targets and sample audio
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
2. Use dummy values on the simulated Garmin sign-in screen
3. Import the embedded sample activities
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

The mobile demo calculates BPM and builds the track list locally without API keys. Playback needs an internet connection to stream the SoundHelix samples.

---

## License

MIT

---

## Links

- **GitHub**: https://github.com/het-sheth/custom-music-for-runners
- **Expo**: https://expo.dev
- **Vercel**: https://vercel.com
