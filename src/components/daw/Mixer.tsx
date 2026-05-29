import { useDaw, useDawActions } from "../../context/DawContext";

export default function Mixer() {
  const { project } = useDaw();
  const { setTrackVolume, setTrackPan } = useDawActions();

  const dbToDisplay = (vol: number) => {
    if (vol <= 0) return "-∞";
    return Math.round(20 * Math.log10(vol));
  };

  return (
    <div className="bg-gray-900 border-t border-gray-700 px-3 py-2">
      <div className="flex items-end gap-3 overflow-x-auto pb-2" style={{ minHeight: 200 }}>
        {project.tracks.map((track) => (
          <div
            key={track.id}
            className="flex flex-col items-center gap-1 bg-gray-800 rounded-lg p-2 min-w-[90px]"
            style={{ borderTop: `3px solid ${track.color}` }}
          >
            <span className="text-[10px] text-gray-400 truncate max-w-[80px] text-center">
              {track.isDrumTrack ? "🥁" : ""} {track.name}
            </span>

            <div className="flex items-center gap-1">
              <span className="text-[10px] text-gray-500 w-5 text-right">L</span>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.01}
                value={track.pan}
                onChange={(e) => setTrackPan(track.id, Number(e.target.value))}
                className="w-16 h-3 appearance-none bg-gray-700 rounded cursor-pointer"
                style={{ writingMode: "horizontal-tb", direction: "ltr" }}
                title={`Pan: ${track.pan.toFixed(2)}`}
              />
              <span className="text-[10px] text-gray-500 w-5">R</span>
            </div>

            <div className="relative h-28 flex items-end">
              <input
                type="range"
                min={0}
                max={1.5}
                step={0.01}
                value={track.volume}
                onChange={(e) => setTrackVolume(track.id, Number(e.target.value))}
                className="w-8 h-28 bg-gray-700 rounded cursor-pointer appearance-none"
                style={{ writingMode: "vertical-lr", direction: "rtl" }}
                title={`Volume: ${dbToDisplay(track.volume)} dB`}
              />
            </div>

            <span className="text-[10px] text-gray-500">{dbToDisplay(track.volume)} dB</span>

            <div className="flex gap-1 mt-1">
              <span className={`text-[10px] px-1 rounded ${track.muted ? "bg-red-700 text-white" : "bg-gray-700 text-gray-500"}`}>M</span>
              <span className={`text-[10px] px-1 rounded ${track.solo ? "bg-yellow-500 text-black" : "bg-gray-700 text-gray-500"}`}>S</span>
            </div>
          </div>
        ))}

        <div className="flex flex-col items-center gap-1 bg-gray-800 rounded-lg p-2 min-w-[90px] border-t-2 border-gray-400">
          <span className="text-[10px] text-gray-400">Master</span>
          <div className="relative h-28 flex items-end">
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.01}
              defaultValue={1}
              className="w-8 h-28 bg-gray-700 rounded cursor-pointer appearance-none"
              style={{ writingMode: "vertical-lr", direction: "rtl" }}
              title="Master Volume"
            />
          </div>
          <span className="text-[10px] text-gray-500">0 dB</span>
        </div>
      </div>
    </div>
  );
}
