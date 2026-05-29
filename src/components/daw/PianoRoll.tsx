import { useState, useRef } from "react";
import { useDaw, useDawActions } from "../../context/DawContext";
import type { Note } from "../../types/daw";

const PIXELS_PER_SECOND = 60;
const NOTE_HEIGHT = 18;
const PIANO_KEY_WIDTH = 60;
const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const MIDI_MIN = 48;
const MIDI_MAX = 84;
const NOTE_COUNT = MIDI_MAX - MIDI_MIN + 1;

function midiToY(midi: number): number {
  return (MIDI_MAX - midi) * NOTE_HEIGHT;
}

function yToMidi(y: number): number {
  return MIDI_MAX - Math.floor(y / NOTE_HEIGHT);
}

export default function PianoRoll() {
  const { project, selectedTrackId, selectedClipId, currentTime, isPlaying } = useDaw();
  const { addClip, addNotesToClip, removeNote } = useDawActions();
  const [addingNotes, setAddingNotes] = useState(false);
  const [addStart, setAddStart] = useState<{ pitch: number; start: number } | null>(null);
  const [addEnd, setAddEnd] = useState<{ pitch: number; end: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const selectedTrack = project.tracks.find((t) => t.id === selectedTrackId);
  const selectedClip = selectedTrack?.clips.find((c) => c.id === selectedClipId);
  const instrument = selectedTrack?.instrument ?? "Piano";
  const isDrum = selectedTrack?.isDrumTrack ?? false;
  const totalWidth = project.totalDuration * PIXELS_PER_SECOND;
  const totalNoteHeight = NOTE_COUNT * NOTE_HEIGHT;

  const handleGridMouseDown = (e: React.MouseEvent) => {
    if (isPlaying || !selectedTrackId || isDrum) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sl = scrollRef.current?.scrollLeft ?? 0;
    const st = scrollRef.current?.scrollTop ?? 0;
    const x = e.clientX - rect.left + sl - PIANO_KEY_WIDTH;
    const y = e.clientY - rect.top + st;
    const start = x / PIXELS_PER_SECOND;
    const midi = yToMidi(y);
    if (midi < MIDI_MIN || midi > MIDI_MAX) return;
    setAddStart({ pitch: midi, start });
    setAddingNotes(true);
  };

  const handleGridMouseUp = (e: React.MouseEvent) => {
    if (!addingNotes || !addStart || !selectedTrackId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sl = scrollRef.current?.scrollLeft ?? 0;
    const x = e.clientX - rect.left + sl - PIANO_KEY_WIDTH;
    const end = x / PIXELS_PER_SECOND;
    const startTime = Math.min(addStart.start, end);
    const endTime = Math.max(addStart.start, end);
    const duration = endTime - startTime;
    const existingClip = selectedClip && !isDrum ? selectedClip : null;
    const note: Note = { pitch: addStart.pitch, start: startTime, end: endTime, velocity: 0.8 };
    let clipId = existingClip?.id;
    if (!clipId) {
      clipId = crypto.randomUUID();
      addClip(selectedTrackId, { id: clipId, startTime: 0, duration: Math.max(duration, 4), notes: [note], name: `${instrument} Clip` });
    } else {
      addNotesToClip(selectedTrackId, clipId, [note]);
    }
    setAddStart(null);
    setAddEnd(null);
    setAddingNotes(false);
  };

  const handleGridMouseMove = (e: React.MouseEvent) => {
    if (!addingNotes || !addStart) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const sl = scrollRef.current?.scrollLeft ?? 0;
    const x = e.clientX - rect.left + sl - PIANO_KEY_WIDTH;
    setAddEnd({ pitch: addStart.pitch, end: x / PIXELS_PER_SECOND });
  };

  const handleNoteDelete = (noteIndex: number) => {
    if (!selectedClipId || !selectedTrackId) return;
    removeNote(selectedTrackId, selectedClipId, noteIndex);
  };

  const allNotes = (selectedTrack?.clips ?? []).flatMap((clip) =>
    clip.notes.map((note) => ({
      ...note,
      start: note.start + clip.startTime,
      end: note.end + clip.startTime,
      clipId: clip.id,
    }))
  );

  if (isDrum) {
    return (
      <div className="flex-1 bg-gray-900 flex items-center justify-center text-gray-500 text-sm">
        Select a drum track to edit patterns in the Drum Sequencer panel.
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-900 overflow-hidden min-h-0">
      <div ref={scrollRef} className="flex-1 overflow-auto min-h-0">
        <div className="flex" style={{ height: totalNoteHeight }}>
          <div className="sticky left-0 z-10 bg-gray-800 border-r border-gray-700" style={{ width: PIANO_KEY_WIDTH, minWidth: PIANO_KEY_WIDTH }}>
            {Array.from({ length: NOTE_COUNT }, (_, i) => {
              const midi = MIDI_MAX - i;
              const isBlack = [1, 3, 6, 8, 10].includes(midi % 12);
              return (
                <div
                  key={midi}
                  className={`flex items-center justify-end px-2 text-xs border-b border-gray-700 ${
                    isBlack ? "bg-gray-800 text-gray-400" : "bg-gray-700 text-gray-300"
                  }`}
                  style={{ height: NOTE_HEIGHT, lineHeight: `${NOTE_HEIGHT}px` }}
                >
                  {NOTE_NAMES[midi % 12]}{Math.floor(midi / 12) - 1}
                </div>
              );
            })}
          </div>

          <div
            className="relative"
            style={{ width: totalWidth, minWidth: totalWidth, height: totalNoteHeight }}
            onMouseDown={handleGridMouseDown}
            onMouseUp={handleGridMouseUp}
            onMouseMove={handleGridMouseMove}
          >
            {Array.from({ length: NOTE_COUNT }, (_, i) => {
              const midi = MIDI_MAX - i;
              const isBlack = [1, 3, 6, 8, 10].includes(midi % 12);
              return Array.from({ length: Math.ceil(project.totalDuration) }, (_, b) => (
                <div
                  key={`${midi}-${b}`}
                  className={`absolute border-b ${isBlack ? "border-gray-700 bg-gray-800" : "border-gray-600 bg-gray-700/[0.5]"}`}
                  style={{
                    left: b * PIXELS_PER_SECOND,
                    top: i * NOTE_HEIGHT,
                    width: PIXELS_PER_SECOND,
                    height: NOTE_HEIGHT,
                  }}
                />
              ));
            })}

            {allNotes.map((note, idx) => (
              <div
                key={`${note.clipId}-${idx}`}
                className="absolute rounded-sm cursor-pointer group"
                style={{
                  left: note.start * PIXELS_PER_SECOND,
                  top: midiToY(note.pitch),
                  width: Math.max(4, (note.end - note.start) * PIXELS_PER_SECOND),
                  height: NOTE_HEIGHT - 1,
                  backgroundColor: selectedTrack?.color || "#3B82F6",
                  opacity: 0.85,
                }}
                onDoubleClick={() => handleNoteDelete(idx)}
                title={`${NOTE_NAMES[note.pitch % 12]}${Math.floor(note.pitch / 12) - 1} | ${note.start.toFixed(2)}s - ${note.end.toFixed(2)}s`}
              >
                <span className="absolute inset-0 flex items-center justify-center text-[8px] text-white opacity-0 group-hover:opacity-100 pointer-events-none">
                  ×
                </span>
              </div>
            ))}

            {addingNotes && addStart && addEnd && (
              <div
                className="absolute rounded-sm bg-blue-400 opacity-60 pointer-events-none"
                style={{
                  left: Math.min(addStart.start, addEnd.end) * PIXELS_PER_SECOND,
                  top: midiToY(addStart.pitch),
                  width: Math.abs(addEnd.end - addStart.start) * PIXELS_PER_SECOND,
                  height: NOTE_HEIGHT - 1,
                }}
              />
            )}

            {isPlaying && (
              <div
                className="absolute top-0 w-0.5 bg-red-500 z-20 pointer-events-none"
                style={{ left: currentTime * PIXELS_PER_SECOND, height: totalNoteHeight }}
              />
            )}
          </div>
        </div>
      </div>

      {!selectedTrackId && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-80 text-gray-500 text-sm pointer-events-none">
          Select a track on the left to begin editing notes.
        </div>
      )}
    </div>
  );
}
