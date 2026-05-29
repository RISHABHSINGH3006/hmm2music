import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import EditorControls from "../components/EditorControls";
import { useProjects } from "../hooks/useProjects";
import type { Note } from "../types/music";
import { playMelody, type Instrument } from "../audio/playMelody";

export default function Editor() {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get("project");
  const { projects, updateProject } = useProjects();

  const project = projectId
    ? projects.find((p) => p.id === projectId) ?? null
    : null;

  const [notes, setNotes] = useState<Note[]>(project?.notes ?? []);
  const [instrument, setInstrument] = useState<Instrument>(
    (project?.instrument as Instrument) ?? "Piano"
  );
  const [bpm, setBpm] = useState(project?.bpm ?? 120);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (project) {
      setNotes(project.notes);
      setInstrument(project.instrument as Instrument);
      setBpm(project.bpm);
    }
  }, [project]);

  const handleMelodyExtracted = (
    extractedNotes: Note[],
    inst: Instrument,
    bpmValue: number
  ) => {
    setNotes(extractedNotes);
    setInstrument(inst);
    setBpm(bpmValue);
    if (projectId) {
      updateProject(projectId, {
        notes: extractedNotes,
        instrument: inst,
        bpm: bpmValue,
      });
    }
  };

  const handlePlay = async () => {
    setLoading(true);
    try {
      await playMelody(notes, instrument, bpm);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {project ? project.title : "Music Editor"}
          </h1>
          {!projectId && (
            <p className="text-sm text-gray-500 mt-1">
              Unsaved project —{" "}
              <Link to="/dashboard" className="text-blue-600 underline">
                save a project first
              </Link>{" "}
              from the Dashboard.
            </p>
          )}
        </div>
        <Link
          to="/dashboard"
          className="text-gray-600 hover:text-gray-900 underline text-sm"
        >
          ← Back to Dashboard
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-4 gap-6">
        <div className="col-span-1 space-y-4">
          <EditorControls onMelodyExtracted={handleMelodyExtracted} />

          {notes.length > 0 && (
            <div className="p-4 bg-white shadow rounded-lg">
              <p className="text-sm text-gray-500 mb-2">
                {notes.length} notes | {instrument} | {bpm} BPM
              </p>
              <button
                onClick={handlePlay}
                disabled={loading}
                className="w-full bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50"
              >
                {loading ? "Playing..." : "▶ Play Melody"}
              </button>
            </div>
          )}
        </div>

        <div className="col-span-3 bg-gray-100 rounded-xl h-[500px] shadow overflow-auto p-6">
          {notes.length === 0 ? (
            <div className="text-center text-gray-600 mt-20 space-y-2">
              <p>Record your humming and click extract to see notes here.</p>
              {projectId && (
                <p className="text-sm">
                  Notes will be saved to project &quot;{project?.title}&quot;.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-3 text-sm font-semibold text-gray-500 border-b pb-2 mb-2">
                <span>Pitch (MIDI)</span>
                <span>Start (s)</span>
                <span>End (s)</span>
              </div>
              {notes.map((note, i) => (
                <div
                  key={i}
                  className="grid grid-cols-3 text-sm bg-white p-2 rounded shadow-sm"
                >
                  <span>{note.pitch}</span>
                  <span>{note.start.toFixed(2)}</span>
                  <span>{note.end.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
