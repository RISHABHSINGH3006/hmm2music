import { useCallback } from "react";
import * as Tone from "tone";
import { useDaw, useDawActions } from "../../context/DawContext";
import { DRUM_SOUNDS } from "../../types/daw";
import { playDrumPreview } from "../../audio/useAudioEngine";
import type { DrumSound } from "../../types/daw";

export default function DrumSequencer() {
  const { project, selectedTrackId } = useDaw();
  const { setDrumStep } = useDawActions();

  const track = project.tracks.find((t) => t.id === selectedTrackId && t.isDrumTrack);
  const pattern = track?.drumPattern ?? null;

  const toggleStep = useCallback(async (sound: DrumSound, step: number) => {
    if (!track) return;
    const current = pattern?.sounds[sound][step].active ?? false;
    const newActive = !current;
    setDrumStep(track.id, sound, step, newActive);
    if (newActive) {
      await Tone.start();
      playDrumPreview(sound);
    }
  }, [track, pattern, setDrumStep]);

  if (!track || !pattern) {
    return (
      <div className="p-6 bg-gray-800 rounded-lg">
        <h3 className="text-sm font-semibold text-gray-300 mb-4">Drum Sequencer</h3>
        <p className="text-gray-500 text-sm">
          Select a drum track (🥁) from the track list to edit patterns.
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-gray-800 rounded-lg">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-300">{track.name} — Pattern</h3>
        <span className="text-[10px] text-gray-500">{pattern.steps} steps</span>
      </div>

      <div className="space-y-1.5">
        {DRUM_SOUNDS.map((sound) => (
          <div key={sound} className="flex items-center gap-2">
            <span className="w-12 text-xs text-gray-400 capitalize">{sound}</span>
            <div className="flex gap-1">
              {pattern.sounds[sound].map((step, si) => {
                const isBeat = si % 4 === 0;
                return (
                  <button
                    key={si}
                    onClick={() => toggleStep(sound, si)}
                    className={`w-7 h-7 rounded-sm transition-colors ${
                      step.active
                        ? (sound === "kick" ? "bg-blue-500" : sound === "snare" ? "bg-green-500" : "bg-yellow-500")
                        : isBeat ? "bg-gray-600" : "bg-gray-700"
                    } hover:ring-1 hover:ring-white`}
                    title={`${sound} step ${si + 1} — click to toggle, preview on activate`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex gap-2 text-[10px] text-gray-500">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-blue-500" /> Kick</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-green-500" /> Snare</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-yellow-500" /> Hi-hat</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-yellow-500" /> Tom</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-yellow-500" /> Clap</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-yellow-500" /> Rim</span>
      </div>
    </div>
  );
}
