import { useDaw, useDawActions } from "../../context/DawContext";

export default function EffectsPanel() {
  const { project, selectedTrackId } = useDaw();
  const { setEffect } = useDawActions();

  const track = project.tracks.find((t) => t.id === selectedTrackId);

  if (!track) {
    return (
      <div className="p-4 bg-gray-800 rounded-lg">
        <h3 className="text-sm font-semibold text-gray-300 mb-4">Effects</h3>
        <p className="text-gray-500 text-sm">Select a track to adjust effects.</p>
      </div>
    );
  }

  const fx = track.effects;

  return (
    <div className="p-4 bg-gray-800 rounded-lg space-y-5">
      <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: track.color }} />
        {track.name} — Effects
      </h3>

      <div className="space-y-4">
        {(["eqLow", "eqMid", "eqHigh"] as const).map((band) => (
          <div key={band}>
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>{band === "eqLow" ? "EQ Low" : band === "eqMid" ? "EQ Mid" : "EQ High"}</span>
              <span>{fx[band] > 0 ? "+" : ""}{fx[band]} dB</span>
            </div>
            <input
              type="range"
              min={-24}
              max={24}
              step={1}
              value={fx[band]}
              onChange={(e) => setEffect(track.id, { [band]: Number(e.target.value) })}
              className="w-full h-1.5 appearance-none bg-gray-700 rounded cursor-pointer"
            />
          </div>
        ))}
      </div>

      <hr className="border-gray-700" />

      <div>
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Reverb</span>
          <span>{Math.round(fx.reverb * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={fx.reverb}
          onChange={(e) => setEffect(track.id, { reverb: Number(e.target.value) })}
          className="w-full h-1.5 appearance-none bg-gray-700 rounded cursor-pointer"
        />
      </div>

      <div>
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Delay</span>
          <span>{Math.round(fx.delay * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={fx.delay}
          onChange={(e) => setEffect(track.id, { delay: Number(e.target.value) })}
          className="w-full h-1.5 appearance-none bg-gray-700 rounded cursor-pointer"
        />
      </div>

      <div>
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Delay Time</span>
          <span>{(fx.delayTime * 1000).toFixed(0)}ms</span>
        </div>
        <input
          type="range"
          min={0.01}
          max={1}
          step={0.01}
          value={fx.delayTime}
          onChange={(e) => setEffect(track.id, { delayTime: Number(e.target.value) })}
          className="w-full h-1.5 appearance-none bg-gray-700 rounded cursor-pointer"
        />
      </div>
    </div>
  );
}
