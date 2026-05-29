import { useState } from "react";
import EditorRecorder from "./EditorRecorder";
import { uploadHumming, downloadMidi } from "../utils/api";
import type { Note } from "../types/music";

type Instrument = "Piano" | "Guitar" | "Violin" | "Flute";

interface Props {
  onMelodyExtracted: (notes: Note[], instrument: Instrument, bpm: number) => void;
}

const INSTRUMENTS: Instrument[] = ["Piano", "Guitar", "Violin", "Flute"];

export default function EditorControls({ onMelodyExtracted }: Props) {
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);
  const [instrument, setInstrument] = useState<Instrument>("Piano");
  const [bpm, setBpm] = useState(120);
  const [error, setError] = useState<string | null>(null);
  const [midiPath, setMidiPath] = useState<string | null>(null);
  const [noteCount, setNoteCount] = useState(0);

  const handleRecordingComplete = (blob: Blob) => {
    setAudioBlob(blob);
    setError(null);
  };

  const handleExtractMelody = async () => {
    if (!audioBlob) {
      setError("Please record humming first");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await uploadHumming(audioBlob, instrument, bpm);
      setMidiPath(result.midi_path);
      setNoteCount(result.notes.length);
      onMelodyExtracted(result.notes, instrument, bpm);
    } catch {
      setError("Melody extraction failed. Ensure the backend is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadMidi = async () => {
    if (!midiPath) {
      setError("No MIDI file available. Extract a melody first.");
      return;
    }
    setError(null);
    try {
      await downloadMidi(midiPath);
    } catch {
      setError("MIDI download failed. Ensure the backend is running.");
    }
  };

  return (
    <div className="p-6 bg-white shadow rounded-lg space-y-6">
      <div>
        <h3 className="font-semibold">Record Humming</h3>
        <EditorRecorder onRecordingComplete={handleRecordingComplete} />
      </div>

      <div>
        <h3 className="font-semibold">Instrument</h3>
        <select
          className="mt-2 w-full border p-2 rounded"
          value={instrument}
          onChange={(e) => setInstrument(e.target.value as Instrument)}
        >
          {INSTRUMENTS.map((inst) => (
            <option key={inst} value={inst}>{inst}</option>
          ))}
        </select>
      </div>

      <div>
        <h3 className="font-semibold">Adjustments</h3>
        <input
          type="range"
          min="60"
          max="180"
          value={bpm}
          onChange={(e) => setBpm(Number(e.target.value))}
          className="w-full"
        />
        <p className="text-sm text-gray-600">{bpm} BPM</p>
      </div>

      <button
        onClick={handleExtractMelody}
        disabled={loading || !audioBlob}
        className="w-full bg-green-600 text-white py-2 rounded-lg disabled:opacity-50"
      >
        {loading ? "Extracting Melody..." : "Extract Melody"}
      </button>

      {midiPath && (
        <button
          onClick={handleDownloadMidi}
          className="w-full bg-purple-600 text-white py-2 rounded-lg"
        >
          Download MIDI ({noteCount} notes)
        </button>
      )}

      {error && (
        <p className="text-red-600 text-sm bg-red-50 p-3 rounded">{error}</p>
      )}
    </div>
  );
}
