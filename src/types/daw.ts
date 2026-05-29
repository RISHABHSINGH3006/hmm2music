export interface Note {
  pitch: number;
  start: number;
  end: number;
  velocity?: number;
}

export type Instrument = "Piano" | "Guitar" | "Violin" | "Flute";

export interface Clip {
  id: string;
  startTime: number;
  duration: number;
  notes: Note[];
  color?: string;
  name?: string;
}

export type DrumSound = "kick" | "snare" | "hihat" | "tom" | "clap" | "rim";

export interface DrumStep {
  active: boolean;
  velocity: number;
}

export interface DrumPattern {
  id: string;
  name: string;
  sounds: Record<DrumSound, DrumStep[]>;
  steps: number;
}

export interface TrackEffects {
  eqLow: number;
  eqMid: number;
  eqHigh: number;
  reverb: number;
  delay: number;
  delayTime: number;
}

export interface Track {
  id: string;
  name: string;
  instrument: Instrument;
  color: string;
  muted: boolean;
  solo: boolean;
  volume: number;
  pan: number;
  clips: Clip[];
  effects: TrackEffects;
  isDrumTrack: boolean;
  drumPattern: DrumPattern | null;
}

export interface DawProject {
  id: string;
  title: string;
  bpm: number;
  tracks: Track[];
  createdAt: string;
  updatedAt: string;
  totalDuration: number;
}

export const TRACK_COLORS = [
  "#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6",
  "#EC4899", "#06B6D4", "#F97316", "#6366F1", "#14B8A6",
];

export const DRUM_SOUNDS: DrumSound[] = ["kick", "snare", "hihat", "tom", "clap", "rim"];

export const DRUM_FREQUENCIES: Record<DrumSound, number> = {
  kick: 60,
  snare: 200,
  hihat: 8000,
  tom: 100,
  clap: 300,
  rim: 400,
};

export const INSTRUMENTS: Instrument[] = ["Piano", "Guitar", "Violin", "Flute"];

export function createDefaultEffects(): TrackEffects {
  return { eqLow: 0, eqMid: 0, eqHigh: 0, reverb: 0, delay: 0, delayTime: 0.25 };
}

export function createDefaultDrumPattern(id: string, steps = 16): DrumPattern {
  return {
    id,
    name: "Beat 1",
    steps,
    sounds: {
      kick: Array.from({ length: steps }, () => ({ active: false, velocity: 0.8 })),
      snare: Array.from({ length: steps }, () => ({ active: false, velocity: 0.8 })),
      hihat: Array.from({ length: steps }, () => ({ active: false, velocity: 0.8 })),
      tom: Array.from({ length: steps }, () => ({ active: false, velocity: 0.8 })),
      clap: Array.from({ length: steps }, () => ({ active: false, velocity: 0.8 })),
      rim: Array.from({ length: steps }, () => ({ active: false, velocity: 0.8 })),
    },
  };
}

export function createDefaultDawProject(title: string): DawProject {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title,
    bpm: 120,
    tracks: [],
    createdAt: now,
    updatedAt: now,
    totalDuration: 32,
  };
}

export function createDefaultTrack(instrument: Instrument, index: number, isDrum: boolean): Track {
  return {
    id: crypto.randomUUID(),
    name: isDrum ? "Drums" : `${instrument} ${index}`,
    instrument,
    color: TRACK_COLORS[index % TRACK_COLORS.length],
    muted: false,
    solo: false,
    volume: isDrum ? 0.8 : 0.7,
    pan: 0,
    clips: [],
    effects: createDefaultEffects(),
    isDrumTrack: isDrum,
    drumPattern: isDrum ? createDefaultDrumPattern(crypto.randomUUID()) : null,
  };
}
