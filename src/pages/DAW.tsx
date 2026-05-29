import React, { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { DawProvider, useDaw, useDawActions } from "../context/DawContext";
import TransportBar from "../components/daw/TransportBar";
import Timeline from "../components/daw/Timeline";
import TrackList from "../components/daw/TrackList";
import PianoRoll from "../components/daw/PianoRoll";
import Mixer from "../components/daw/Mixer";
import DrumSequencer from "../components/daw/DrumSequencer";
import EffectsPanel from "../components/daw/EffectsPanel";
import type { Instrument } from "../types/daw";

type RightPanel = "none" | "drums" | "effects";

class ErrorBoundary extends React.Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div className="h-dvh flex flex-col items-center justify-center bg-gray-900 text-red-400 gap-4 p-8">
          <h2 className="text-xl font-bold">DAW Error</h2>
          <pre className="text-sm font-mono max-w-lg whitespace-pre-wrap">{this.state.error.message}</pre>
          <Link to="/dashboard" className="text-blue-400 underline mt-4">← Return to Dashboard</Link>
        </div>
      );
    }
    return this.props.children;
  }
}

function DawNav() {
  return (
    <div className="flex-shrink-0 bg-gray-900 border-b border-gray-700 px-4 py-2 flex items-center gap-6 text-sm">
      <Link to="/" className="text-gray-300 hover:text-white font-bold">Hum2Music</Link>
      <Link to="/dashboard" className="text-gray-400 hover:text-white">Dashboard</Link>
      <Link to="/editor" className="text-gray-400 hover:text-white">Editor</Link>
      <span className="text-blue-400 font-semibold">DAW</span>
    </div>
  );
}

function DawContent() {
  const { project } = useDaw();
  const { addTrack } = useDawActions();
  const [rightPanel, setRightPanel] = useState<RightPanel>("none");

  const handleAddInstrument = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as Instrument | "";
    if (val) {
      addTrack(val);
      e.target.value = "";
    }
  };

  return (
    <div className="h-dvh flex flex-col bg-gray-950 text-white overflow-hidden">
      <DawNav />
      <TransportBar />

      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        <Timeline />

        <div className="flex-1 flex overflow-hidden min-h-0">
          <TrackList />

          <div className="flex-1 flex flex-col overflow-hidden min-h-0">
            <div className="flex-1 flex overflow-hidden min-h-0">
              <div className="flex-1 overflow-auto min-h-0">
                <PianoRoll />
              </div>

              {rightPanel !== "none" && (
                <div className="w-72 flex-shrink-0 bg-gray-800 border-l border-gray-700 overflow-y-auto p-3">
                  {rightPanel === "drums" && <DrumSequencer />}
                  {rightPanel === "effects" && <EffectsPanel />}
                </div>
              )}
            </div>

            <Mixer />
          </div>
        </div>
      </div>

      <div className="flex-shrink-0 bg-gray-900 border-t border-gray-700 px-4 py-1.5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <span className="text-gray-500">+ Add:</span>
          <select
            className="bg-gray-800 text-white border border-gray-700 rounded px-2 py-1 text-xs"
            onChange={handleAddInstrument}
          >
            <option value="">Instrument…</option>
            <option value="Piano">Piano</option>
            <option value="Guitar">Guitar</option>
            <option value="Violin">Violin</option>
            <option value="Flute">Flute</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setRightPanel(rightPanel === "drums" ? "none" : "drums")}
            className={`px-3 py-1 rounded transition-colors ${
              rightPanel === "drums" ? "bg-orange-600 text-white" : "bg-gray-700 text-gray-300 hover:text-white"
            }`}
          >
            🥁 Drums
          </button>
          <button
            onClick={() => setRightPanel(rightPanel === "effects" ? "none" : "effects")}
            className={`px-3 py-1 rounded transition-colors ${
              rightPanel === "effects" ? "bg-purple-600 text-white" : "bg-gray-700 text-gray-300 hover:text-white"
            }`}
          >
            🎛 Effects
          </button>
        </div>
      </div>

      {project.tracks.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
          <div className="bg-gray-900/95 border border-gray-600 rounded-xl p-8 text-center pointer-events-auto shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-3">DAW Studio</h2>
            <p className="text-gray-400 mb-6">Add tracks to start composing</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => addTrack("Piano")} className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg text-sm">+ Piano</button>
              <button onClick={() => addTrack("Guitar")} className="bg-green-600 hover:bg-green-500 text-white px-5 py-2 rounded-lg text-sm">+ Guitar</button>
              <button onClick={() => addTrack("Piano", true)} className="bg-orange-600 hover:bg-orange-500 text-white px-5 py-2 rounded-lg text-sm">🥁 Drums</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DAW() {
  return (
    <DawProvider>
      <ErrorBoundary>
        <DawContent />
      </ErrorBoundary>
    </DawProvider>
  );
}
