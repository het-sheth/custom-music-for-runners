# StrideSync 2.1

**Bio-Responsive Running App with AI-Powered Music Generation**

An app that analyzes your running biometrics in real-time and generates music optimized for your performance, based on PLOS One (2024) Auditory-Motor Synchronization research.

---

## Project Structure

```
stridesync/
│
├── mobile/                    # React Native (Expo) Mobile App
│   ├── src/
│   │   ├── components/        # UI Components
│   │   │   ├── MetricCard.tsx       # Displays metrics with haptic feedback
│   │   │   ├── PerformanceGraph.tsx # Real-time cadence vs BPM chart
│   │   │   ├── CoachPanel.tsx       # AI reasoning display
│   │   │   └── SessionButton.tsx    # Start/Stop button
│   │   ├── screens/
│   │   │   └── HomeScreen.tsx       # Main dashboard
│   │   ├── services/
│   │   │   ├── GarminMockService.ts # Simulates biometric data
│   │   │   └── MiniMaxService.ts    # AI coach (calls backend API)
│   │   ├── store/
│   │   │   └── useStrideSyncStore.ts # Zustand state management
│   │   ├── hooks/
│   │   │   └── useStrideSession.ts  # Session orchestration
│   │   ├── theme/
│   │   │   └── index.ts             # Design system (colors, fonts)
│   │   └── types/
│   │       └── index.ts             # TypeScript interfaces
│   ├── assets/fonts/          # Inter & SpaceMono fonts
│   ├── App.tsx                # Entry point
│   ├── app.json               # Expo configuration
│   └── package.json
│
├── api/                       # Vercel Serverless Backend
│   ├── coach.ts               # POST /api/coach - AI performance analysis
│   ├── music.ts               # POST /api/music - Music generation
│   └── health.ts              # GET /api/health - Health check
│
├── src/                       # Web App (Vite + React) - Optional
│   └── ...                    # Same features as mobile, for browser
│
├── vercel.json                # Vercel deployment config
├── .env.example               # Environment variables template
└── package.json               # Root dependencies
```

---

## How It Works

1. **Biometric Input**: App receives cadence (steps/min) and heart rate data
2. **AI Analysis**: MiniMax M2.1 analyzes data using PLOS One research
3. **Mode Selection**:
   - **ENDURANCE**: HR < 75% max → Match music BPM to cadence (5-7% O2 reduction)
   - **INTERVAL**: HR ≥ 75% max → Progressive BPM increase to 110% (motor entrainment)
4. **Music Generation**: MiniMax Music-2.5 creates tempo-matched tracks

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/het-sheth/custom-music-for-runners.git
cd custom-music-for-runners

# Install root dependencies (for serverless API)
npm install

# Install mobile app dependencies
cd mobile
npm install
cd ..
```

### 2. Run Mobile App (No API keys needed for demo)

```bash
cd mobile
npx expo start
```

Scan QR code with **Expo Go** app on your phone. The app works with simulated data out of the box.

---

## API Keys Setup

### MiniMax API (Optional - for real AI features)

| API | Purpose | Free Tier | Pricing |
|-----|---------|-----------|---------|
| **MiniMax Text (M2.1)** | AI performance coach | 10,000 credits/month | ~$0.004/request |
| **MiniMax Music** | Music generation | 10,000 credits/month | ~$0.035/generation |

**Get API Keys:**
1. Go to [platform.minimax.io](https://platform.minimax.io)
2. Sign up (free)
3. Navigate to API Keys section
4. Create keys for Text and Music APIs

**Yes, MiniMax has a FREE tier** with 10,000 credits/month - enough for testing!

---

## Deploy Backend to Vercel

### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

### Step 2: Deploy

```bash
cd custom-music-for-runners
vercel
```

Follow prompts. You'll get a URL like: `https://stridesync-xyz.vercel.app`

### Step 3: Set Environment Variables

**Option A: Vercel Dashboard**
1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Select your project → Settings → Environment Variables
3. Add:
   - `MINIMAX_API_KEY` = your MiniMax Text API key
   - `MINIMAX_MUSIC_API_KEY` = your MiniMax Music API key

**Option B: CLI**
```bash
vercel env add MINIMAX_API_KEY production
vercel env add MINIMAX_MUSIC_API_KEY production
```

### Step 4: Redeploy with env vars

```bash
vercel --prod
```

---

## Connect Mobile App to Backend

### Create `.env` in mobile folder:

```bash
cd mobile
echo "EXPO_PUBLIC_API_URL=https://your-vercel-url.vercel.app" > .env
```

### Restart Expo:

```bash
npx expo start --clear
```

---

## Test the API

### Health Check
```bash
curl https://your-vercel-url.vercel.app/api/health
```

### Test Coach Endpoint
```bash
curl -X POST https://your-vercel-url.vercel.app/api/coach \
  -H "Content-Type: application/json" \
  -d '{
    "cadence": 168,
    "heartRate": 145,
    "avgCadence": 168,
    "maxHR": 185,
    "recentData": []
  }'
```

### Test Music Endpoint
```bash
curl -X POST https://your-vercel-url.vercel.app/api/music \
  -H "Content-Type: application/json" \
  -d '{
    "bpmStart": 168,
    "bpmPeak": 185,
    "genre": "electronic-drive",
    "energyProfile": "building",
    "durationSeconds": 240
  }'
```

---

## Environment Variables Reference

### Backend (Vercel)

| Variable | Required | Description |
|----------|----------|-------------|
| `MINIMAX_API_KEY` | No* | MiniMax Text API for AI coach |
| `MINIMAX_MUSIC_API_KEY` | No* | MiniMax Music API for generation |

*App works without these (uses local analysis)

### Mobile App

| Variable | Required | Description |
|----------|----------|-------------|
| `EXPO_PUBLIC_API_URL` | No | Your Vercel backend URL |

---

## Running Without API Keys

The app is designed to work **without API keys**:

- **Mobile App**: Uses simulated Garmin data and local AI analysis
- **Backend**: Falls back to local analysis if MiniMax unavailable
- **Demo Mode**: Full functionality with mock data

This means you can demo the app immediately without any setup!

---

## Available Music Genres

| Genre Key | Style |
|-----------|-------|
| `high-impact-cinematic` | Epic orchestral + electronic |
| `electronic-drive` | High-energy EDM |
| `motivational-rock` | Power rock anthems |
| `ambient-endurance` | Steady atmospheric beats |
| `hip-hop-energy` | Rhythmic hip-hop |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Mobile | React Native, Expo, TypeScript |
| State | Zustand |
| Charts | react-native-svg |
| Haptics | expo-haptics |
| Backend | Vercel Serverless Functions |
| AI | MiniMax M2.1 (Text), MiniMax Music-2.5 |

---

## Research Basis

Based on **PLOS One (2024)** Auditory-Motor Synchronization study:

1. **Exact BPM Matching**: Reduces oxygen consumption 5-7%
2. **Cadence Boost**: 10% tempo increase triggers involuntary motor sync
3. **HR-Based Switching**: <75% max HR → endurance, ≥75% → interval

---

## Troubleshooting

### "Network request failed" on mobile
- Check if backend is deployed: `curl your-url.vercel.app/api/health`
- Verify `EXPO_PUBLIC_API_URL` in `.env`
- Restart Expo with `--clear` flag

### API returns mock data
- API keys not set in Vercel
- Check Vercel logs: `vercel logs`

### Fonts not loading
- Run `npx expo start --clear` to clear cache

---

## License

MIT

---

## Links

- **GitHub**: https://github.com/het-sheth/custom-music-for-runners
- **MiniMax API**: https://platform.minimax.io
- **Expo**: https://expo.dev
- **Vercel**: https://vercel.com
