import { useCallback } from "react";
import { useDaw } from "../../context/DawContext";
import { useAudioEngine } from "../../audio/useAudioEngine";

export default function TransportBar() {
  const { project, isPlaying, dispatch, currentTime } = useDaw();
  const { play, stop, pause } = useAudioEngine();

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}.${ms.toString().padStart(2, "0")}`;
  };

  const togglePlay = useCallback(() => {
    if (isPlaying) pause();
    else play();
  }, [isPlaying, play, pause]);

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-gray-900 text-white shadow-lg border-b border-gray-700">
      <div className="flex items-center gap-3">
        <button
          onClick={stop}
          className="p-2 hover:bg-gray-700 rounded text-lg"
          title="Stop"
        >
          ■
        </button>
        <button
          onClick={togglePlay}
          className={`p-2 px-4 rounded text-lg font-bold ${isPlaying ? "bg-green-600 hover:bg-green-500" : "bg-gray-700 hover:bg-gray-600"}`}
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? "⏸" : "▶"}
        </button>
        <div className="text-sm font-mono text-gray-300 min-w-[110px]">
          {formatTime(currentTime)} / {formatTime(project.totalDuration)}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 uppercase tracking-wide">BPM</span>
          <input
            type="number"
            value={project.bpm}
            onChange={(e) => dispatch({ type: "SET_BPM", bpm: Math.max(20, Math.min(300, Number(e.target.value))) })}
            className="w-16 bg-gray-800 text-white border border-gray-600 rounded px-2 py-1 text-sm text-center"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 uppercase tracking-wide">Title</span>
          <input
            value={project.title}
            onChange={(e) => dispatch({ type: "SET_TITLE", title: e.target.value })}
            className="w-40 bg-gray-800 text-white border border-gray-600 rounded px-2 py-1 text-sm"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-gray-400">
        <span>{project.tracks.length} tracks</span>
      </div>
    </div>
  );
}
