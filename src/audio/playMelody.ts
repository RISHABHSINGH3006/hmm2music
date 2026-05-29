import * as Tone from "tone";
import type { Note } from "../types/music";

export type Instrument = "Piano" | "Guitar" | "Violin" | "Flute";

let currentSynth: Tone.PolySynth | null = null;
let currentInstrument: Instrument | null = null;

interface VoiceSettings {
  oscillatorType: "triangle" | "sawtooth" | "sine";
  attack: number;
  decay: number;
  sustain: number;
  release: number;
}

const SETTINGS: Record<Instrument, VoiceSettings> = {
  Piano:  { oscillatorType: "triangle", attack: 0.005, decay: 0.3, sustain: 0.4, release: 1 },
  Guitar: { oscillatorType: "sawtooth", attack: 0.01,  decay: 0.5, sustain: 0.3, release: 0.8 },
  Violin: { oscillatorType: "sawtooth", attack: 0.1,   decay: 0.3, sustain: 0.6, release: 1.2 },
  Flute:  { oscillatorType: "sine",     attack: 0.02,  decay: 0.2, sustain: 0.7, release: 0.5 },
};

export async function playMelody(
  notes: Note[],
  instrument: Instrument = "Piano",
  bpm: number = 120
) {
  if (!notes.length) return;

  await Tone.start();

  if (!currentSynth || currentInstrument !== instrument) {
    currentSynth?.dispose();
    const s = SETTINGS[instrument];
    const synth = new Tone.PolySynth();
    synth.set({
      oscillator: { type: s.oscillatorType },
      envelope: { attack: s.attack, decay: s.decay, sustain: s.sustain, release: s.release },
    });
    synth.toDestination();
    currentSynth = synth;
    currentInstrument = instrument;
  }

  Tone.Transport.cancel();
  Tone.Transport.stop();
  Tone.Transport.bpm.value = bpm;
  Tone.Transport.position = 0;

  notes.forEach((note) => {
    const frequency = Tone.Frequency(note.pitch, "midi").toFrequency();
    const duration = note.end - note.start;

    Tone.Transport.schedule((time) => {
      currentSynth!.triggerAttackRelease(frequency, duration, time);
    }, note.start);
  });

  Tone.Transport.start();
}
