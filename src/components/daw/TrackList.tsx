import { useCallback } from "react";
import { useDaw, useDawActions } from "../../context/DawContext";
import { INSTRUMENTS } from "../../types/daw";
import type { Instrument } from "../../types/daw";

const TRACK_HEADER_WIDTH = 220;

export default function TrackList() {
  const { project, selectedTrackId, setSelectedTrackId } = useDaw();
  const { addTrack, removeTrack, duplicateTrack, setTrackMute, setTrackSolo, setTrackName, setTrackInstrument } = useDawActions();

  const handleAddTrack = useCallback(() => {
    addTrack("Piano");
  }, [addTrack]);

  const handleAddDrumTrack = useCallback(() => {
    addTrack("Piano", true);
  }, [addTrack]);

  return (
    <div className="flex flex-col bg-gray-800 border-r border-gray-700 h-full" style={{ minWidth: TRACK_HEADER_WIDTH, maxWidth: TRACK_HEADER_WIDTH }}>
      <div className="flex-shrink-0 px-3 py-2 bg-gray-900 border-b border-gray-700 flex items-center justify-between">
        <span className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Tracks</span>
        <div className="flex gap-1">
          <button
            onClick={handleAddTrack}
            className="text-gray-400 hover:text-white text-lg leading-none px-1"
            title="Add instrument track"
          >+</button>
          <button
            onClick={handleAddDrumTrack}
            className="text-gray-400 hover:text-white text-lg leading-none px-1"
            title="Add drum track"
          >🥁</button>
        </div>
      </div>

      {project.tracks.length === 0 && (
        <div className="flex-1 flex items-center justify-center p-4 overflow-y-auto">
          <p className="text-gray-500 text-sm text-center">
            No tracks yet. Click + to add an instrument or 🥁 for drums.
          </p>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
      {project.tracks.map((track) => (
        <div
          key={track.id}
          onClick={() => setSelectedTrackId(track.id)}
          className={`px-3 py-2 border-b border-gray-700 cursor-pointer transition-colors ${
            selectedTrackId === track.id ? "bg-gray-700" : "hover:bg-gray-600"
          }`}
          style={{ borderLeft: `3px solid ${track.color}` }}
        >
          <div className="flex items-center gap-1">
            <input
              value={track.name}
              onChange={(e) => setTrackName(track.id, e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="flex-1 bg-transparent text-white text-sm outline-none border-b border-transparent focus:border-blue-500 px-1 py-0.5"
            />
            <button
              onClick={(e) => { e.stopPropagation(); duplicateTrack(track.id); }}
              className="text-gray-500 hover:text-white text-xs"
              title="Duplicate track"
            >⧉</button>
            <button
              onClick={(e) => { e.stopPropagation(); removeTrack(track.id); }}
              className="text-gray-500 hover:text-red-400 text-sm"
              title="Delete track"
            >×</button>
          </div>

          <div className="flex items-center gap-2 mt-1">
            {track.isDrumTrack ? (
              <span className="text-xs text-orange-400">🥁 Drums</span>
            ) : (
              <select
                value={track.instrument}
                onChange={(e) => setTrackInstrument(track.id, e.target.value as Instrument)}
                onClick={(e) => e.stopPropagation()}
                className="bg-gray-700 text-gray-300 text-xs rounded px-1 py-0.5 outline-none"
              >
                {INSTRUMENTS.map((inst) => (
                  <option key={inst} value={inst}>{inst}</option>
                ))}
              </select>
            )}

            <div className="flex items-center gap-1 ml-auto">
              <button
                onClick={(e) => { e.stopPropagation(); setTrackMute(track.id, !track.muted); }}
                className={`text-xs px-1.5 rounded ${track.muted ? "bg-red-600 text-white" : "bg-gray-700 text-gray-400 hover:text-white"}`}
                title="Mute"
              >M</button>
              <button
                onClick={(e) => { e.stopPropagation(); setTrackSolo(track.id, !track.solo); }}
                className={`text-xs px-1.5 rounded ${track.solo ? "bg-yellow-500 text-black" : "bg-gray-700 text-gray-400 hover:text-white"}`}
                title="Solo"
              >S</button>
            </div>
          </div>
        </div>
      ))}
      </div>
    </div>
  );
}
