import { useEffect, useRef, useCallback } from "react";
import * as Tone from "tone";
import { useDaw } from "../context/DawContext";
import type { Instrument, Track, Clip, Note, DrumSound } from "../types/daw";

interface TrackSynth {
  synth: Tone.PolySynth;
  volume: Tone.Volume;
  pan: Tone.Panner;
  eq: Tone.EQ3;
  reverb: Tone.Reverb;
  delay: Tone.FeedbackDelay;
}

const trackSynths = new Map<string, TrackSynth>();

const INSTRUMENT_SETTINGS: Record<Instrument, Record<string, unknown>> = {
  Piano:  { oscillator: { type: "triangle" as const }, envelope: { attack: 0.005, decay: 0.3, sustain: 0.4, release: 1 } },
  Guitar: { oscillator: { type: "sawtooth" as const }, envelope: { attack: 0.01, decay: 0.5, sustain: 0.3, release: 0.8 } },
  Violin: { oscillator: { type: "sawtooth" as const }, envelope: { attack: 0.1, decay: 0.3, sustain: 0.6, release: 1.2 } },
  Flute:  { oscillator: { type: "sine" as const }, envelope: { attack: 0.02, decay: 0.2, sustain: 0.7, release: 0.5 } },
};

const DRUM_SETTINGS: Record<DrumSound, Record<string, unknown>> = {
  kick:  { oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.05 } },
  snare: { oscillator: { type: "triangle" }, envelope: { attack: 0.001, decay: 0.15, sustain: 0, release: 0.05 } },
  hihat: { oscillator: { type: "square" }, envelope: { attack: 0.001, decay: 0.06, sustain: 0, release: 0.02 } },
  tom:   { oscillator: { type: "sine" }, envelope: { attack: 0.003, decay: 0.25, sustain: 0, release: 0.08 } },
  clap:  { oscillator: { type: "sawtooth" }, envelope: { attack: 0.001, decay: 0.12, sustain: 0, release: 0.04 } },
  rim:   { oscillator: { type: "triangle" }, envelope: { attack: 0.001, decay: 0.06, sustain: 0, release: 0.02 } },
};

const DRUM_FREQS: Record<DrumSound, number> = {
  kick: 55, snare: 180, hihat: 8000, tom: 120, clap: 250, rim: 350,
};

function getOrCreateSynth(trackId: string, instrument: Instrument): TrackSynth {
  const existing = trackSynths.get(trackId);
  if (existing) return existing;

  const volume = new Tone.Volume(0).toDestination();
  const pan = new Tone.Panner(0);
  const eq = new Tone.EQ3(0, 0, 0);
  const reverb = new Tone.Reverb({ decay: 1, wet: 0 });
  const delay = new Tone.FeedbackDelay({ delayTime: 0.25, feedback: 0.3, wet: 0 });

  const synth = new Tone.PolySynth(Tone.Synth);
  synth.set(INSTRUMENT_SETTINGS[instrument]);
  synth.chain(pan, eq, reverb, delay, volume);

  const ts: TrackSynth = { synth, volume, pan, eq, reverb, delay };
  trackSynths.set(trackId, ts);
  return ts;
}

const drumNoise = (() => {
  let noise: Tone.Noise | null = null;
  let noiseEnv: Tone.AmplitudeEnvelope | null = null;
  return {
    play(time: number, duration: number, velocity: number) {
      if (!noise) {
        noise = new Tone.Noise("white");
        noiseEnv = new Tone.AmplitudeEnvelope({
          attack: 0.001, decay: duration, sustain: 0, release: 0.02,
        }).toDestination();
        noise.connect(noiseEnv);
      }
      noiseEnv!.triggerAttackRelease(duration * velocity, time);
    },
  };
})();

export function playDrumPreview(sound: DrumSound) {
  const settings = DRUM_SETTINGS[sound];
  const freq = DRUM_FREQS[sound];

  const osc = new Tone.Oscillator({
    type: (settings.oscillator as { type: string }).type as OscillatorType,
    frequency: freq,
  }).start();

  const env = new Tone.AmplitudeEnvelope(settings.envelope as Record<string, unknown>).toDestination();
  osc.connect(env);
  env.triggerAttackRelease(0.15);
  setTimeout(() => { osc.dispose(); env.dispose(); }, 500);
}

export function useAudioEngine() {
  const { project, setIsPlaying, currentTime, setCurrentTime } = useDaw();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    Tone.Transport.cancel();
    Tone.Transport.stop();
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlaying(false);
    setCurrentTime(0);
  }, [setIsPlaying, setCurrentTime]);

  const play = useCallback(async () => {
    await Tone.start();

    const hasSolo = project.tracks.some((t: Track) => t.solo);

    Tone.Transport.cancel();
    Tone.Transport.bpm.value = project.bpm;
    Tone.Transport.position = currentTime;

    project.tracks.forEach((track: Track) => {
      const shouldPlay = hasSolo ? track.solo : !track.muted;
      if (!shouldPlay) return;

      const ts = getOrCreateSynth(track.id, track.instrument);

      ts.volume.volume.value = Tone.gainToDb(track.volume);
      ts.pan.pan.value = track.pan;
      ts.eq.low.value = track.effects.eqLow;
      ts.eq.mid.value = track.effects.eqMid;
      ts.eq.high.value = track.effects.eqHigh;
      ts.reverb.wet.value = track.effects.reverb;
      ts.delay.wet.value = track.effects.delay;
      ts.delay.delayTime.value = track.effects.delayTime;

      if (track.isDrumTrack && track.drumPattern) {
        const { sounds } = track.drumPattern;
        const stepDuration = (60 / project.bpm) / 4;
        const soundKeys = Object.keys(sounds) as DrumSound[];

        soundKeys.forEach((sound) => {
          sounds[sound].forEach((step: { active: boolean; velocity: number }, si: number) => {
            if (!step.active) return;

            const settings = DRUM_SETTINGS[sound];
            const freq = DRUM_FREQS[sound];

            Tone.Transport.schedule((time: number) => {
              if (sound === "hihat") {
                drumNoise.play(time, 0.04 * step.velocity, step.velocity);
              }
              const osc = new Tone.Oscillator({
                type: (settings.oscillator as { type: string }).type as OscillatorType,
                frequency: freq,
              }).start(time);
              const env = new Tone.AmplitudeEnvelope(
                settings.envelope as Record<string, unknown>
              ).toDestination();
              osc.connect(env);
              env.triggerAttackRelease(0.15, time);
              Tone.Transport.schedule(() => { osc.dispose(); env.dispose(); }, 0.5 + time);
            }, si * stepDuration);
          });
        });
      } else {
        track.clips.forEach((clip: Clip) => {
          clip.notes.forEach((note: Note) => {
            const freq = Tone.Frequency(note.pitch, "midi").toFrequency();
            const dur = Math.max(0.01, note.end - note.start);
            Tone.Transport.schedule((time: number) => {
              ts.synth.triggerAttackRelease(freq, dur, time, note.velocity ?? 0.7);
            }, note.start + clip.startTime);
          });
        });
      }
    });

    Tone.Transport.start("+0.01");

    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setCurrentTime(Tone.Transport.seconds);
    }, 50);

    setIsPlaying(true);

    Tone.Transport.schedule(() => {
      stop();
    }, project.totalDuration);
  }, [project, currentTime, setIsPlaying, setCurrentTime, stop]);

  const pause = useCallback(() => {
    Tone.Transport.pause();
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlaying(false);
  }, [setIsPlaying]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      Tone.Transport.cancel();
      Tone.Transport.stop();
    };
  }, []);

  return { play, stop, pause };
}

export { getOrCreateSynth };
export type { TrackSynth };
