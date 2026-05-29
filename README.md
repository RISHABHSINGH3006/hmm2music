# 🎵 hmm2music

### Turn Your Humming Into Real Music

**hmm2music** is a complete music creation tool that transforms humming into playable, editable music. Hum a melody into your computer's microphone, and the app detects the notes you sang, converts them into musical data, and plays them back using realistic instrument sounds. Beyond simple conversion, it includes a full multi-track music studio where you can compose, layer instruments, program drum beats, and apply professional audio effects — all from your web browser.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [How It Works](#how-it-works)
- [Project Structure](#project-structure)
- [Build and Installation](#build-and-installation)
- [How to Run](#how-to-run)
- [Using the Application](#using-the-application)
- [Deployment](#deployment)
- [API Reference](#api-reference)

---

## Project Overview

hmm2music solves a common creative problem: you have a melody in your head, but you don't play an instrument well enough to get it out. With hmm2music, you simply hum or sing into your computer's microphone, and the software figures out what notes you sang. It then plays those notes back using virtual instruments like piano, guitar, violin, or flute.

Once your melody is captured, a full Digital Audio Workstation (DAW) lets you build on it. You can:

- **Add more tracks** — layer multiple instruments playing different melodies
- **Edit notes** — click and drag on a piano roll to adjust pitches and timing
- **Program drums** — click buttons in a step sequencer to create beat patterns
- **Mix your song** — adjust volume, panning, and add effects like reverb and EQ
- **Download your work** — export as a standard MIDI file for use in other software

Think of it as having a music producer, a band, and a recording studio all inside your browser.

---

## Features

### 🎤 Humming Recorder
Record audio directly from your computer's microphone using the browser's built-in recording capability. The recording is automatically converted to a high-quality WAV format suitable for analysis. After recording, you can preview the audio before processing.

### 🧠 Automatic Melody Extraction
The recorded audio is sent to a Python-powered analysis engine that uses pitch detection (called the "pYIN algorithm") to identify every note you hummed. It determines:
- **Which note** you sang (represented as a MIDI number — e.g., Middle C is 60, A440 is 69)
- **When the note started** and **when it ended** (in seconds)
- The result is a list of musical notes ready for playback and editing.

### 🎹 Virtual Instruments
Notes are not just data — they become real sound through **Tone.js**, a powerful audio synthesis library. Four instruments are available, each with distinct sonic character:
- **Piano** — warm, rounded tone with a triangle waveform and gentle decay
- **Guitar** — bright, plucked sound with a sawtooth waveform
- **Violin** — expressive, sustained tone with a slow attack (like a bow drawing across strings)
- **Flute** — pure, airy sound from a sine wave with quick response

Each instrument's volume, panning, EQ, reverb, and delay can be adjusted per track.

### 🎼 MIDI Export
Download your extracted melody as a standard `.mid` (MIDI) file. MIDI files can be opened in virtually any music software — GarageBand, FL Studio, Ableton Live, Logic Pro, MuseScore, and more. This makes hmm2music a great idea-sketching tool for professional workflows.

### 🏗️ Multi-Track DAW Studio
The Digital Audio Workstation (DAW) is the heart of the composition experience. It supports:
- **Unlimited tracks** — add as many instrument and drum tracks as you want
- **Track types** — melodic tracks (Piano, Guitar, Violin, Flute) and drum tracks
- **Per-track controls** — rename, duplicate, delete, mute, and solo each track
- **Color-coded tracks** — each track gets a unique color for easy visual identification

### 🖊️ Piano Roll Editor
A visual grid where you draw musical notes, just like professional music software:
- **Vertical axis** — piano key labels on the left (C2 through C6)
- **Horizontal axis** — time, measured in seconds
- **Click and drag** to draw a note at a specific pitch and duration
- **Double-click** a note to delete it
- **Hover** over a note to see its pitch name and timing
- Notes sync automatically with the timeline and playback engine

### 🥁 Drum Sequencer
A 16-step pattern sequencer with six percussion sounds:
- **Kick** — low, thumping bass drum
- **Snare** — sharp, cracking backbeat
- **Hi-hat** — crisp, high-frequency cymbal sound (uses noise synthesis for realism)
- **Tom** — mid-range drum
- **Clap** — synthetic hand-clap
- **Rim** — short, metallic rim-shot

Click any step button to toggle it on or off. Green-highlighted beats mark the downbeats (1, 5, 9, 13). **Clicking a step plays a preview** so you can hear each sound while building your pattern.

### 🎚️ Mixer Console
A vertical mixing desk at the bottom of the DAW with professional controls per track:
- **Volume fader** — vertical slider with decibel (dB) readout
- **Pan control** — horizontal slider to position sound left or right in stereo
- **Mute (M)** — instantly silence a track
- **Solo (S)** — isolate a track and mute everything else
- **Master channel** — controls the overall output level

### 🎛️ Effects Processor
Each track has its own effects chain:
- **3-Band Equalizer (EQ)** — boost or cut low, mid, and high frequencies by ±24 dB
- **Reverb** — add space and depth (0% to 100% wet)
- **Delay** — create echo effects with adjustable feedback time (10ms to 1000ms)

Effects are applied in real-time during playback through a professional signal chain: Synth → Panner → EQ → Reverb → Delay → Volume → Speakers.

### 💾 Project Management
- **Save projects** — all tracks, notes, drum patterns, and settings are saved to your browser's localStorage
- **Load projects** — access saved projects from the Dashboard
- **Auto-save** — changes are persisted automatically as you work
- **No account required** — everything stays on your computer

---

## Technologies Used

### Frontend (What runs in your browser)

| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.2 | User interface framework — manages the visual components and their behavior |
| **TypeScript** | 5.9 | A safer version of JavaScript that catches errors before you run the code |
| **Vite** | 7.2 | Development server and build tool — makes the app load instantly during development |
| **Tailwind CSS** | 4.1 | Styling system — provides ready-made design tokens for colors, spacing, and layout |
| **Tone.js** | 15.1 | Audio engine — synthesizes instrument sounds and synchronizes playback timing |
| **React Router** | 7.10 | Navigation — handles moving between pages (Home, Dashboard, Editor, DAW) |
| **Axios** | 1.13 | HTTP client — sends audio files to the backend and receives note data back |

### Backend (The analysis engine)

| Technology | Version | Purpose |
|---|---|---|
| **Python** | 3.13 | Programming language for the server-side analysis |
| **FastAPI** | 0.115 | Web framework — creates the API endpoints that the frontend communicates with |
| **Uvicorn** | 0.34 | ASGI server — runs the FastAPI application |
| **Librosa** | 0.10 | Audio analysis library — the "ears" that detect pitch and notes in audio |
| **NumPy** | 2.2 | Numerical computing — handles the math behind audio processing |
| **Mido** | 1.3 | MIDI library — creates standard MIDI files from note data |
| **SoundFile** | 0.13 | Audio file I/O — reads and writes WAV files |
| **SciPy** | 1.17 | Scientific computing — signal processing algorithms |

### Browser APIs (Built into your browser)

| API | Use |
|---|---|
| **MediaRecorder** | Captures audio from your microphone |
| **Web Audio API** | Converts raw audio into proper WAV format |
| **AudioContext** | Decodes audio data for playback and conversion |

---

## How It Works

### The Big Picture

The application has two parts that work together:

1. **The Frontend** (React app running in your browser) — this is what you see and interact with
2. **The Backend** (Python server running on your computer) — this does the "heavy lifting" of analyzing audio

### Recording Flow (Step-by-Step)

```
You hum a melody
       ↓
Browser microphone captures the audio
       ↓
Audio is converted to a WAV file (a standard audio format)
       ↓
WAV file is sent to the Python backend via HTTP request
       ↓
Librosa loads the audio and runs pitch detection (pYIN algorithm)
       ↓
For each moment in time, the algorithm determines:
  - Is the person singing? (voiced/unvoiced detection)
  - What frequency (pitch) are they singing?
       ↓
Frequencies are converted to MIDI note numbers
  Formula: MIDI = 69 + 12 × log₂(frequency / 440)
  (A440 = MIDI note 69)
       ↓
Consecutive moments with the same MIDI note are grouped into a "note"
       ↓
Notes shorter than 80ms are filtered out (noise/spurious detections)
       ↓
A MIDI file (.mid) is generated from the note list
       ↓
The backend sends back:
  { notes: [{pitch, start, end}, ...], midi_path: "..." }
       ↓
The frontend receives the notes and:
  - Displays them in the editor
  - Makes them playable via Tone.js
  - Offers the MIDI file for download
```

### Playback Engine

When you press "Play" on a melody or in the DAW:

1. **Tone.js Transport** starts ticking at the selected BPM (beats per minute)
2. For each note, a **PolySynth voice** is created with the selected instrument's sound profile
3. The synth's signal passes through a chain of audio effects:
   - **Panner** → positions sound left/right in stereo
   - **EQ3** → adjusts bass, mid, and treble frequencies
   - **Reverb** → adds simulated room ambiance
   - **Delay** → creates echo with feedback
   - **Volume** → controls final output level
4. Notes are scheduled with precise timing — the `triggerAttackRelease()` method starts and stops each note at the correct moment
5. All tracks play simultaneously with perfect synchronization

### Drum Synthesis

Drums work differently from melodic instruments:

- Each drum sound uses a dedicated **Oscillator** (sound wave generator) with a unique frequency:
  - Kick: 55 Hz (very low sine wave)
  - Snare: 180 Hz (triangle wave)
  - Hi-hat: 8,000 Hz + white noise (square wave with noise blend)
  - Tom: 120 Hz (sine wave)
  - Clap: 250 Hz (sawtooth wave)
  - Rim: 350 Hz (triangle wave)

- Each uses a **percussive envelope** — the sound starts instantly (1ms attack) and dies quickly (50-350ms decay) with no sustain, mimicking how real drums work

- The hi-hat is special: it layers white noise through an amplitude envelope on top of the oscillator, creating a realistic "tshh" sound

### DAW State Management

The DAW uses React's **Context + Reducer** pattern:

- A single "state object" holds the entire project: tracks, clips, notes, drum patterns, effects settings, BPM, and playback position
- **Actions** (like "ADD_TRACK", "SET_DRUM_STEP", "SET_EFFECT") describe what changed
- The **Reducer** takes the current state + an action and produces the new state
- This ensures all changes are predictable, traceable, and won't cause unintended side effects

```
User clicks a drum step
       ↓
setDrumStep(trackId, "kick", 3, true)
       ↓
dispatch({ type: "SET_DRUM_STEP", trackId, sound: "kick", step: 3, active: true })
       ↓
reducer updates state: tracks[0].drumPattern.sounds.kick[3].active = true
       ↓
React re-renders the drum grid with step 3 highlighted
       ↓
When playback starts, the audio engine reads the pattern and schedules the kick sound at step 3
```

---

## Project Structure

```
hmm2music/
│
├── src/                          # Frontend source code (React + TypeScript)
│   ├── main.tsx                  # Application entry point — mounts React to the page
│   ├── App.tsx                   # Root component — sets up routing
│   ├── App.css                   # App-level styles (currently empty)
│   ├── index.css                 # Global styles — imports Tailwind CSS
│   │
│   ├── pages/                    # Full-page views (one per route)
│   │   ├── Home.tsx              # Landing page — explains the app, CTA button
│   │   ├── Dashboard.tsx         # Project manager — create, list, delete projects
│   │   ├── Editor.tsx            # Humming recorder + melody extraction + playback
│   │   └── DAW.tsx               # Full Digital Audio Workstation
│   │
│   ├── components/               # Reusable UI pieces
│   │   ├── Navbar.tsx            # Top navigation bar (Home, Dashboard, Editor, DAW)
│   │   ├── Sidebar.tsx           # Left sidebar on Dashboard
│   │   ├── ProjectCard.tsx       # Project preview card (title, date, instrument, notes)
│   │   ├── EditorControls.tsx    # Recording controls, instrument picker, BPM slider
│   │   ├── EditorRecorder.tsx    # Microphone recorder with WAV conversion
│   │   │
│   │   └── daw/                  # DAW Studio sub-components
│   │       ├── TransportBar.tsx  # Play/Stop/Pause, BPM input, time display
│   │       ├── Timeline.tsx      # Time ruler with bar/beat grid and playhead
│   │       ├── TrackList.tsx     # Left panel — add/remove/rename tracks, mute/solo
│   │       ├── PianoRoll.tsx     # Note grid editor — click-drag to draw notes
│   │       ├── Mixer.tsx         # Vertical faders — volume, pan, mute, solo per track
│   │       ├── DrumSequencer.tsx # Step sequencer grid — kick, snare, hi-hat, etc.
│   │       └── EffectsPanel.tsx  # Per-track EQ, reverb, and delay controls
│   │
│   ├── context/                  # React Context providers (shared state)
│   │   └── DawContext.tsx        # DAW state management — reducer, actions, context
│   │
│   ├── hooks/                    # Custom React hooks
│   │   └── useProjects.ts        # localStorage project CRUD operations
│   │
│   ├── audio/                    # Audio synthesis and playback
│   │   ├── playMelody.ts         # Single-melody Tone.js playback
│   │   └── useAudioEngine.ts     # Multi-track DAW playback engine + drum synthesis
│   │
│   ├── types/                    # TypeScript type definitions
│   │   ├── music.ts              # Note, Instrument type
│   │   ├── daw.ts                # Track, Clip, DrumPattern, DawProject, etc.
│   │   └── project.ts            # Project interface for Dashboard
│   │
│   ├── utils/                    # Utility functions
│   │   └── api.ts                # Axios HTTP client + uploadHumming, downloadMidi
│   │
│   └── router/
│       └── AppRouter.tsx         # React Router configuration — all page routes
│
├── backend/                      # Python backend (FastAPI)
│   ├── main.py                   # API server — /extract-melody, /download-midi
│   ├── requirements.txt          # Python package dependencies
│   └── uploads/                  # Temporary storage for audio files and MIDI output
│       └── .gitkeep              # Keeps the directory in version control
│
├── public/                       # Static assets served directly
│   ├── vite.svg                  # App icon
│   └── 404.html                  # SPA fallback for GitHub Pages routing
│
├── .github/workflows/            # GitHub Actions automation
│   └── deploy.yml                # Auto-deploy to GitHub Pages on push to main
│
├── index.html                    # HTML shell for the React app
├── vite.config.ts                # Vite build configuration
├── tsconfig.json                 # TypeScript configuration (references sub-configs)
├── tsconfig.app.json             # TypeScript config for app source code
├── tsconfig.node.json            # TypeScript config for build tooling
├── eslint.config.js              # Code quality rules
├── package.json                  # Frontend dependencies and npm scripts
├── package-lock.json             # Exact dependency versions (auto-generated)
├── .gitignore                    # Files excluded from version control
├── .env.example                  # Template for environment variables
└── README.md                     # This file
```

### What Each Configuration File Does

| File | Purpose |
|---|---|
| `package.json` | Lists all JavaScript dependencies and defines scripts (`npm run dev`, `npm run build`, etc.) |
| `tsconfig.json` | Root TypeScript config — references the app and node configs |
| `tsconfig.app.json` | TypeScript rules for the React source code — strict mode, JSX support, DOM types |
| `tsconfig.node.json` | TypeScript rules for Vite config — Node.js types |
| `vite.config.ts` | Vite build tool settings — plugins (React, Tailwind), base URL path |
| `eslint.config.js` | Code style rules — catches bugs, enforces consistent formatting |
| `.gitignore` | Tells Git which files not to track — `node_modules/`, `dist/`, `__pycache__/`, `*.pyc` |

---

## Build and Installation

### What You Need

1. **Node.js** version 18 or newer — [Download from nodejs.org](https://nodejs.org)
   - This includes `npm` (Node Package Manager) automatically
   - To check: open a terminal and type `node --version` and `npm --version`

2. **Python** version 3.11 or newer — [Download from python.org](https://python.org)
   - During installation, check ✅ "Add Python to PATH"
   - To check: open a terminal and type `python --version` and `pip --version`

3. **A modern web browser** — Chrome, Edge, or Firefox (needed for microphone recording)

### Step-by-Step Setup

#### 1. Get the Code

```bash
# Download the project (if using Git)
git clone https://github.com/YOUR_USERNAME/hmm2music.git
cd hmm2music

# Or simply open the project folder in your terminal
```

#### 2. Install Frontend Dependencies

This downloads all the JavaScript libraries the app needs (React, Tone.js, Tailwind CSS, etc.):

```bash
npm install
```

This creates a `node_modules/` folder and may take 1-2 minutes. You only need to run this once.

#### 3. Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
cd ..
```

This downloads the Python libraries (FastAPI, Librosa, NumPy, Mido, etc.). This may take 2-5 minutes depending on your internet speed.

#### 4. Verify the Build

```bash
npm run build
```

If this completes without errors, everything is set up correctly. The output goes into a `dist/` folder.

---

## How to Run

You need **two terminal windows** open at the same time, both in the `hmm2music` folder.

### Terminal 1 — Start the Backend

```bash
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

When successful, you'll see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

The `--reload` flag means the server automatically restarts when you change code.

### Terminal 2 — Start the Frontend

```bash
npm run dev -- --host
```

When successful, you'll see:
```
VITE v7.2.7  ready in 800 ms
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.x.x:5173/
```

### Open the App

Open your browser and go to **http://localhost:5173**

You should see the landing page with "Turn Your Humming Into Real Music" and a "Start Creating" button.

### Verify the Backend

Open **http://localhost:8000/docs** in your browser. You should see an interactive API documentation page (Swagger UI). This confirms the backend is working.

### Stopping the Servers

- In each terminal window, press **Ctrl + C** to stop the server
- Close the terminal windows when done

### Quick Troubleshooting

| Problem | Solution |
|---|---|
| "Port 8000 already in use" | Another program is using port 8000. Change the port: `--port 8001` (then update `src/utils/api.ts` line 5) |
| "Port 5173 already in use" | Vite will automatically try the next port (5174, 5175...) — check the terminal output |
| "Python not found" | Python is not in your PATH. Reinstall Python and check ✅ "Add Python to PATH" |
| "Module not found" errors | Run `npm install` again to ensure all dependencies are downloaded |
| Microphone not working | Allow microphone permission in your browser when prompted |

---

## Using the Application

### Page 1: Home (`/`)
The landing page. Explains what the app does in three simple cards. Click **"Start Creating →"** to go to the Dashboard.

### Page 2: Dashboard (`/dashboard`)
Your project hub:
- Click **"+ New Project"** → enter a name → click Save
- Click any project card to open it in the DAW
- Click **×** on a card to delete the project
- Use the sidebar to navigate

### Page 3: Humming Editor (`/editor`)
Convert humming to notes:
1. Click **"Start Recording"** → hum or sing into your microphone
2. Click **"Stop Recording"** → an audio preview appears
3. Choose an **Instrument** from the dropdown (Piano, Guitar, Violin, or Flute)
4. Adjust the **BPM slider** to set the tempo
5. Click **"Extract Melody"** → the backend analyzes your humming
6. Once complete, click **"▶ Play Melody"** to hear your humming played back with the selected instrument
7. Click **"Download MIDI"** to save the melody as a .mid file

### Page 4: DAW Studio (`/daw`)
The full music production environment:

**Adding Tracks:**
- Use the **+ Add** dropdown at the bottom to add Piano, Guitar, Violin, or Flute tracks
- Click **🥁** in the track list header to add a drum track

**Drawing Notes (Piano Roll):**
- Click a track in the left panel to select it
- Click and drag on the piano roll grid to draw a note
- Double-click a note to delete it
- The piano key labels on the left show which note you're placing

**Programming Drums:**
- Select a drum track (🥁)
- Click the **🥁 Drums** button at the bottom right to open the sequencer
- Click any step button to toggle it on/off
- Each row is a different drum sound; each column is a 16th-note step

**Playing Your Composition:**
- Press **▶** (the play button in the transport bar) to hear everything
- Press **■** (stop) to reset to the beginning
- Use **M** (mute) and **S** (solo) buttons on each track to control what plays

**Mixing:**
- Use the vertical faders in the Mixer at the bottom to adjust volume
- Use the horizontal sliders to pan sounds left or right

**Effects:**
- Select a track, then click **🎛 Effects** at the bottom right
- Adjust the 3-band EQ, Reverb, and Delay sliders

---

## Deployment

### Option 1: GitHub Pages (Frontend Only)

The frontend can be deployed to GitHub Pages for free:

1. Push your code to a GitHub repository
2. Go to **Settings → Pages** in your repository
3. Set the source to **GitHub Actions**
4. Push to the `main` branch — the included `.github/workflows/deploy.yml` file handles the rest

The frontend will be available at `https://YOUR_USERNAME.github.io/hmm2music/`

> ⚠️ **Important**: The backend must be deployed separately (see below). Update `src/utils/api.ts` line 5 with your backend URL before deploying.

### Option 2: Vercel (Frontend + Backend)

[Vercel](https://vercel.com) can host both:

1. Import your GitHub repository into Vercel
2. The frontend is auto-detected (Vite project)
3. For the backend, add a `vercel.json` in the `backend/` folder with the Python runtime settings

### Option 3: Render (Backend)

[Render](https://render.com) offers a free tier for Python web services:

1. Create a new **Web Service**
2. Connect your GitHub repository
3. Set the root directory to `backend/`
4. Build command: `pip install -r requirements.txt`
5. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

---

## API Reference

The backend exposes two endpoints. The interactive documentation is available at `http://localhost:8000/docs` when running locally.

### POST `/extract-melody`

Analyze an audio file and extract musical notes.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body fields:
  - `file` (required) — WAV audio file
  - `instrument` (optional, default: "Piano") — selected instrument name
  - `bpm` (optional, default: 120) — beats per minute

**Response (200 OK):**
```json
{
  "notes": [
    { "pitch": 69, "start": 0.023, "end": 0.512 },
    { "pitch": 71, "start": 0.512, "end": 1.024 }
  ],
  "midi_path": "/path/to/generated/file.mid",
  "instrument": "Piano",
  "bpm": 120,
  "note_count": 2
}
```

**Response Fields:**

| Field | Type | Description |
|---|---|---|
| `notes` | Array | List of detected notes |
| `notes[].pitch` | Number | MIDI note number (60 = C4, 69 = A4) |
| `notes[].start` | Number | Start time in seconds |
| `notes[].end` | Number | End time in seconds |
| `midi_path` | String | File path to the generated MIDI file |
| `instrument` | String | Instrument name echoed back |
| `bpm` | Number | BPM value echoed back |
| `note_count` | Number | Total number of notes detected |

### GET `/download-midi/`

Download a generated MIDI file.

**Request:**
- Method: `GET`
- Query parameter: `path` (URL-encoded file path from the extraction response)

**Response (200 OK):**
- Content-Type: `audio/midi`
- Body: Binary MIDI file data

---

## Credits

Built with:
- [React](https://react.dev) — UI library
- [Tone.js](https://tonejs.github.io) — Web Audio framework
- [FastAPI](https://fastapi.tiangolo.com) — Python API framework
- [Librosa](https://librosa.org) — Audio analysis library
- [Tailwind CSS](https://tailwindcss.com) — Utility-first CSS framework
- [Vite](https://vitejs.dev) — Build tool

---

## License

This project is open source and available under the MIT License.
