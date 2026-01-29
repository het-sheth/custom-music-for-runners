# StrideSync 2.1

**Bio-Responsive Running Application with AI-Powered Music Generation**

A cutting-edge running companion that uses MiniMax M2.1 AI to analyze your biometrics and generate performance-optimizing music in real-time, based on research from the PLOS One (2024) Auditory-Motor Synchronization study.

## Features

### Core Functionality

- **AI Performance Coach**: Uses MiniMax M2.1 with Interleaved Thinking to analyze runner biometrics and determine optimal performance modes
- **Two Performance Modes**:
  - **ENDURANCE MODE**: Steady-state BPM matching current cadence to reduce oxygen consumption by 5-7%
  - **INTERVAL MODE**: Progressive BPM structure (100% → 110% cadence boost) for speed training

### Data Infrastructure

- **GarminMockService**: Simulates Garmin Connect API with:
  - `getHistoricalData()`: Returns runner profile with avg cadence, max HR, threshold pace
  - `getLiveStream()`: Real-time biometric streaming (cadence, HR) every second

### Live UI & Visualization

- **Live Sync Graph**: Dual-axis real-time chart (Recharts)
  - Y-Axis 1: Live Cadence (SPM)
  - Y-Axis 2: Generated Music BPM
  - X-Axis: Time (Seconds)

- **Vibe Radar**: 3D visualization (@react-three/fiber)
  - Pulsing core synchronized with Music BPM
  - Dynamic colors based on sync score

- **Research Insight Panel**:
  - Displays MiniMax M2.1 thinking process
  - Shows reasoning for BPM decisions
  - Cites PLOS One (2024) research

### Music Generation (Stub)

- **MusicGeneratorService**: Interfaces with MiniMax Music-2.5 API
- **Performance Constitution** includes:
  - BPM_START, BPM_PEAK
  - GENRE (e.g., "High-Impact Cinematic")
  - ENERGY_PROFILE, DURATION, EMOTIONAL_ARC

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Recharts** for data visualization
- **@react-three/fiber** for 3D graphics
- **Zustand** for state management

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Add your MiniMax API keys to .env
```

### Development

```bash
npm run dev
```

The app will open at http://localhost:3000

### Build

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── Dashboard.tsx          # Main command center layout
│   ├── LiveSyncGraph.tsx      # Real-time cadence vs BPM chart
│   ├── VibeRadar.tsx          # 3D BPM visualization
│   ├── ResearchInsightPanel.tsx # AI thinking display
│   ├── BiometricPanel.tsx     # Live metrics display
│   └── ControlPanel.tsx       # Session controls
├── services/
│   ├── GarminMockService.ts   # Mock Garmin Connect API
│   ├── MiniMaxCoachService.ts # AI performance coach
│   └── MusicGeneratorService.ts # Music-2.5 API stub
├── store/
│   └── useStrideSyncStore.ts  # Zustand state management
├── hooks/
│   └── useStrideSession.ts    # Session orchestration hook
├── types/
│   └── index.ts               # TypeScript interfaces
└── App.tsx                    # Root component
```

## Research Background

Based on the **PLOS One (2024)** study on Auditory-Motor Synchronization:

1. **Exact BPM Matching**: Synchronizing music tempo to running cadence reduces oxygen consumption by 5-7% through enhanced neuromuscular efficiency

2. **Cadence Boost Strategy**: Gradual tempo increase of 5-10% above natural cadence triggers involuntary motor synchronization, improving running economy at higher speeds

3. **HR-Based Mode Selection**:
   - < 75% max HR → ENDURANCE mode (steady BPM)
   - > 75% max HR → INTERVAL mode (progressive BPM)

## API Integration

### MiniMax M2.1 (text_generation_v2)

Used as a "Digital Performance Coach" with Interleaved Thinking to:
- Analyze runner biometrics
- Apply research guidelines
- Make evidence-based decisions

### MiniMax Music-2.5

Receives "Performance Constitution" to generate:
- BPM-accurate running tracks
- Genre-specific instrumentation
- Energy-profiled audio

## Environment Variables

```env
VITE_MINIMAX_API_KEY=your_m2.1_api_key
VITE_MINIMAX_MUSIC_API_KEY=your_music_api_key
```

## License

MIT
