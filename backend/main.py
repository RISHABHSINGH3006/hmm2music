import os
import uuid
import numpy as np
import librosa
import mido
from mido import MidiFile, MidiTrack, Message
from fastapi import FastAPI, UploadFile, File, Form, Query
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="hmm2music Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

SR = 22050
HOP_LENGTH = 512
FRAME_TIME = HOP_LENGTH / SR
MIN_NOTE_DURATION = 0.08
MIN_MIDI = 40
MAX_MIDI = 84


def freq_to_midi(freq: float) -> int:
    return int(round(69 + 12 * np.log2(freq / 440.0)))


def midi_to_note_name(midi: int) -> str:
    notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
    return f"{notes[midi % 12]}{midi // 12 - 1}"


def extract_notes(audio_path: str):
    y, sr = librosa.load(audio_path, sr=SR, mono=True)

    f0, voiced_flag, _ = librosa.pyin(
        y,
        fmin=librosa.note_to_hz("E2"),
        fmax=librosa.note_to_hz("C6"),
        sr=SR,
        hop_length=HOP_LENGTH,
    )

    if f0 is None:
        return []

    notes = []
    i = 0
    n_frames = len(voiced_flag)

    while i < n_frames:
        if not voiced_flag[i] or np.isnan(f0[i]):
            i += 1
            continue

        midi = freq_to_midi(f0[i])
        start_frame = i

        while (
            i < n_frames
            and voiced_flag[i]
            and not np.isnan(f0[i])
            and freq_to_midi(f0[i]) == midi
        ):
            i += 1

        duration_frames = i - start_frame
        duration_sec = duration_frames * FRAME_TIME

        if duration_sec >= MIN_NOTE_DURATION and MIN_MIDI <= midi <= MAX_MIDI:
            notes.append({
                "pitch": midi,
                "start": round(start_frame * FRAME_TIME, 3),
                "end": round(i * FRAME_TIME, 3),
            })

    return notes


def notes_to_midi(notes, output_path: str, bpm: int = 120):
    mid = MidiFile()
    track = MidiTrack()
    mid.tracks.append(track)

    ticks_per_beat = 480
    mid.ticks_per_beat = ticks_per_beat
    seconds_per_tick = 60.0 / bpm / ticks_per_beat

    track.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(bpm), time=0))

    last_tick = 0
    for note in notes:
        start_tick = int(note["start"] / seconds_per_tick)
        end_tick = int(note["end"] / seconds_per_tick)

        delta_on = max(0, start_tick - last_tick)
        delta_off = max(0, end_tick - start_tick)

        track.append(Message("note_on", note=note["pitch"], velocity=80, time=delta_on))
        track.append(Message("note_off", note=note["pitch"], velocity=0, time=delta_off))

        last_tick = end_tick

    mid.save(output_path)


@app.post("/extract-melody")
async def extract_melody(
    file: UploadFile = File(...),
    instrument: str = Form("Piano"),
    bpm: int = Form(120),
):
    file_id = str(uuid.uuid4())[:8]
    audio_ext = os.path.splitext(file.filename or "audio.wav")[1] or ".wav"
    audio_path = os.path.join(UPLOAD_DIR, f"{file_id}{audio_ext}")
    midi_path = os.path.join(UPLOAD_DIR, f"{file_id}.mid")

    content = await file.read()
    with open(audio_path, "wb") as f:
        f.write(content)

    notes = extract_notes(audio_path)
    notes_to_midi(notes, midi_path, bpm=bpm)

    return {
        "notes": notes,
        "midi_path": midi_path,
        "instrument": instrument,
        "bpm": bpm,
        "note_count": len(notes),
    }


@app.get("/download-midi/")
async def download_midi(path: str = Query(...)):
    if not os.path.isfile(path):
        return {"error": "File not found"}, 404
    return FileResponse(path, media_type="audio/midi", filename="extracted_melody.mid")
