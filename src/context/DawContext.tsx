/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useReducer, useState, useCallback, type ReactNode, type Dispatch } from "react";
import type {
  DawProject, Track, Clip, Note, Instrument,
  DrumPattern, DrumSound, TrackEffects,
} from "../types/daw";
import { createDefaultDawProject, createDefaultTrack } from "../types/daw";

export type DawAction =
  | { type: "SET_PROJECT"; project: DawProject }
  | { type: "SET_BPM"; bpm: number }
  | { type: "SET_TITLE"; title: string }
  | { type: "SET_DURATION"; duration: number }
  | { type: "ADD_TRACK"; instrument: Instrument; isDrum?: boolean }
  | { type: "REMOVE_TRACK"; trackId: string }
  | { type: "DUPLICATE_TRACK"; trackId: string }
  | { type: "SET_TRACK_VOLUME"; trackId: string; volume: number }
  | { type: "SET_TRACK_PAN"; trackId: string; pan: number }
  | { type: "SET_TRACK_MUTE"; trackId: string; muted: boolean }
  | { type: "SET_TRACK_SOLO"; trackId: string; solo: boolean }
  | { type: "SET_TRACK_NAME"; trackId: string; name: string }
  | { type: "SET_TRACK_INSTRUMENT"; trackId: string; instrument: Instrument }
  | { type: "ADD_CLIP"; trackId: string; clip: Clip }
  | { type: "REMOVE_CLIP"; trackId: string; clipId: string }
  | { type: "UPDATE_CLIP"; trackId: string; clipId: string; updates: Partial<Clip> }
  | { type: "MOVE_CLIP"; trackId: string; clipId: string; newStartTime: number }
  | { type: "ADD_NOTES_TO_CLIP"; trackId: string; clipId: string; notes: Note[] }
  | { type: "REMOVE_NOTE"; trackId: string; clipId: string; noteIndex: number }
  | { type: "UPDATE_NOTE"; trackId: string; clipId: string; noteIndex: number; note: Note }
  | { type: "SET_DRUM_STEP"; trackId: string; sound: DrumSound; step: number; active: boolean }
  | { type: "SET_DRUM_PATTERN"; trackId: string; pattern: DrumPattern }
  | { type: "SET_EFFECT"; trackId: string; effect: Partial<TrackEffects> }
;

export function dawReducer(state: DawProject, action: DawAction): DawProject {
  const updateTrack = (trackId: string, fn: (t: Track) => Track): Track[] =>
    state.tracks.map((t) => (t.id === trackId ? fn(t) : t));

  switch (action.type) {
    case "SET_PROJECT": return { ...action.project, updatedAt: new Date().toISOString() };
    case "SET_BPM": return { ...state, bpm: action.bpm, updatedAt: new Date().toISOString() };
    case "SET_TITLE": return { ...state, title: action.title, updatedAt: new Date().toISOString() };
    case "SET_DURATION": return { ...state, totalDuration: action.duration, updatedAt: new Date().toISOString() };
    case "ADD_TRACK": {
      const idx = state.tracks.length;
      return { ...state, tracks: [...state.tracks, createDefaultTrack(action.instrument, idx + 1, !!action.isDrum)], updatedAt: new Date().toISOString() };
    }
    case "REMOVE_TRACK": return { ...state, tracks: state.tracks.filter((t) => t.id !== action.trackId), updatedAt: new Date().toISOString() };
    case "DUPLICATE_TRACK": {
      const source = state.tracks.find((t) => t.id === action.trackId);
      if (!source) return state;
      const dup: Track = { ...source, id: crypto.randomUUID(), name: `${source.name} (copy)`, clips: source.clips.map((c) => ({ ...c, id: crypto.randomUUID() })), drumPattern: source.drumPattern ? { ...source.drumPattern, id: crypto.randomUUID() } : null };
      return { ...state, tracks: [...state.tracks, dup], updatedAt: new Date().toISOString() };
    }
    case "SET_TRACK_VOLUME": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, volume: action.volume })), updatedAt: new Date().toISOString() };
    case "SET_TRACK_PAN": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, pan: action.pan })), updatedAt: new Date().toISOString() };
    case "SET_TRACK_MUTE": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, muted: action.muted })), updatedAt: new Date().toISOString() };
    case "SET_TRACK_SOLO": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, solo: action.solo })), updatedAt: new Date().toISOString() };
    case "SET_TRACK_NAME": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, name: action.name })), updatedAt: new Date().toISOString() };
    case "SET_TRACK_INSTRUMENT": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, instrument: action.instrument })), updatedAt: new Date().toISOString() };
    case "ADD_CLIP": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, clips: [...t.clips, action.clip] })), updatedAt: new Date().toISOString() };
    case "REMOVE_CLIP": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, clips: t.clips.filter((c) => c.id !== action.clipId) })), updatedAt: new Date().toISOString() };
    case "UPDATE_CLIP": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, clips: t.clips.map((c) => c.id === action.clipId ? { ...c, ...action.updates } : c) })), updatedAt: new Date().toISOString() };
    case "MOVE_CLIP": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, clips: t.clips.map((c) => c.id === action.clipId ? { ...c, startTime: action.newStartTime } : c) })), updatedAt: new Date().toISOString() };
    case "ADD_NOTES_TO_CLIP": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, clips: t.clips.map((c) => c.id === action.clipId ? { ...c, notes: [...c.notes, ...action.notes], duration: Math.max(c.duration, ...action.notes.map((n) => n.end)) } : c) })), updatedAt: new Date().toISOString() };
    case "REMOVE_NOTE": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, clips: t.clips.map((c) => c.id === action.clipId ? { ...c, notes: c.notes.filter((_, i) => i !== action.noteIndex) } : c) })), updatedAt: new Date().toISOString() };
    case "UPDATE_NOTE": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, clips: t.clips.map((c) => c.id === action.clipId ? { ...c, notes: c.notes.map((n, i) => i === action.noteIndex ? action.note : n) } : c) })), updatedAt: new Date().toISOString() };
    case "SET_DRUM_STEP": return { ...state, tracks: updateTrack(action.trackId, (t) => {
      if (!t.drumPattern) return t;
      const sounds = { ...t.drumPattern.sounds };
      const steps = [...sounds[action.sound]];
      steps[action.step] = { ...steps[action.step], active: action.active };
      sounds[action.sound] = steps;
      return { ...t, drumPattern: { ...t.drumPattern, sounds } };
    }), updatedAt: new Date().toISOString() };
    case "SET_DRUM_PATTERN": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, drumPattern: action.pattern })), updatedAt: new Date().toISOString() };
    case "SET_EFFECT": return { ...state, tracks: updateTrack(action.trackId, (t) => ({ ...t, effects: { ...t.effects, ...action.effect } })), updatedAt: new Date().toISOString() };
    default: return state;
  }
}

export interface DawContextValue {
  project: DawProject;
  dispatch: Dispatch<DawAction>;
  isPlaying: boolean;
  setIsPlaying: (v: boolean) => void;
  currentTime: number;
  setCurrentTime: (v: number) => void;
  selectedTrackId: string | null;
  setSelectedTrackId: (v: string | null) => void;
  selectedClipId: string | null;
  setSelectedClipId: (v: string | null) => void;
}

const DawContext = createContext<DawContextValue | null>(null);

export function DawProvider({ children, initialProject }: { children: ReactNode; initialProject?: DawProject }) {
  const [project, dispatch] = useReducer(dawReducer, initialProject ?? createDefaultDawProject("Untitled"));
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);

  return (
    <DawContext.Provider value={{ project, dispatch, isPlaying, setIsPlaying, currentTime, setCurrentTime, selectedTrackId, setSelectedTrackId, selectedClipId, setSelectedClipId }}>
      {children}
    </DawContext.Provider>
  );
}

export function useDaw() {
  const ctx = useContext(DawContext);
  if (!ctx) throw new Error("useDaw must be used within DawProvider");
  return ctx;
}

export function useDawActions() {
  const { dispatch } = useDaw();

  const addTrack = useCallback((instrument: Instrument, isDrum = false) => dispatch({ type: "ADD_TRACK", instrument, isDrum }), [dispatch]);
  const removeTrack = useCallback((trackId: string) => dispatch({ type: "REMOVE_TRACK", trackId }), [dispatch]);
  const duplicateTrack = useCallback((trackId: string) => dispatch({ type: "DUPLICATE_TRACK", trackId }), [dispatch]);
  const setBpm = useCallback((bpm: number) => dispatch({ type: "SET_BPM", bpm }), [dispatch]);
  const setDuration = useCallback((duration: number) => dispatch({ type: "SET_DURATION", duration }), [dispatch]);
  const setTrackVolume = useCallback((trackId: string, volume: number) => dispatch({ type: "SET_TRACK_VOLUME", trackId, volume }), [dispatch]);
  const setTrackPan = useCallback((trackId: string, pan: number) => dispatch({ type: "SET_TRACK_PAN", trackId, pan }), [dispatch]);
  const setTrackMute = useCallback((trackId: string, muted: boolean) => dispatch({ type: "SET_TRACK_MUTE", trackId, muted }), [dispatch]);
  const setTrackSolo = useCallback((trackId: string, solo: boolean) => dispatch({ type: "SET_TRACK_SOLO", trackId, solo }), [dispatch]);
  const setTrackName = useCallback((trackId: string, name: string) => dispatch({ type: "SET_TRACK_NAME", trackId, name }), [dispatch]);
  const setTrackInstrument = useCallback((trackId: string, instrument: Instrument) => dispatch({ type: "SET_TRACK_INSTRUMENT", trackId, instrument }), [dispatch]);
  const addClip = useCallback((trackId: string, clip: Clip) => dispatch({ type: "ADD_CLIP", trackId, clip }), [dispatch]);
  const removeClip = useCallback((trackId: string, clipId: string) => dispatch({ type: "REMOVE_CLIP", trackId, clipId }), [dispatch]);
  const updateClip = useCallback((trackId: string, clipId: string, updates: Partial<Clip>) => dispatch({ type: "UPDATE_CLIP", trackId, clipId, updates }), [dispatch]);
  const moveClip = useCallback((trackId: string, clipId: string, newStartTime: number) => dispatch({ type: "MOVE_CLIP", trackId, clipId, newStartTime }), [dispatch]);
  const addNotesToClip = useCallback((trackId: string, clipId: string, notes: Note[]) => dispatch({ type: "ADD_NOTES_TO_CLIP", trackId, clipId, notes }), [dispatch]);
  const removeNote = useCallback((trackId: string, clipId: string, noteIndex: number) => dispatch({ type: "REMOVE_NOTE", trackId, clipId, noteIndex }), [dispatch]);
  const updateNote = useCallback((trackId: string, clipId: string, noteIndex: number, note: Note) => dispatch({ type: "UPDATE_NOTE", trackId, clipId, noteIndex, note }), [dispatch]);
  const setDrumStep = useCallback((trackId: string, sound: DrumSound, step: number, active: boolean) => dispatch({ type: "SET_DRUM_STEP", trackId, sound, step, active }), [dispatch]);
  const setEffect = useCallback((trackId: string, effect: Partial<TrackEffects>) => dispatch({ type: "SET_EFFECT", trackId, effect }), [dispatch]);

  return { addTrack, removeTrack, duplicateTrack, setBpm, setDuration, setTrackVolume, setTrackPan, setTrackMute, setTrackSolo, setTrackName, setTrackInstrument, addClip, removeClip, updateClip, moveClip, addNotesToClip, removeNote, updateNote, setDrumStep, setEffect };
}
