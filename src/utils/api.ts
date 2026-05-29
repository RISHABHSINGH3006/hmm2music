import axios from "axios";
import type { Note } from "../types/music";

const API = axios.create({
  baseURL: "http://localhost:8000",
});

export default API;

interface ExtractResult {
  notes: Note[];
  midi_path: string;
}

export async function uploadHumming(
  blob: Blob,
  instrument?: string,
  bpm?: number
): Promise<ExtractResult> {
  const wavFile = new File([blob], "humming.wav", { type: "audio/wav" });

  const formData = new FormData();
  formData.append("file", wavFile);
  if (instrument) formData.append("instrument", instrument);
  if (bpm) formData.append("bpm", String(bpm));

  const res = await API.post<{ notes: Note[]; midi_path: string }>(
    "/extract-melody",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  );

  return { notes: res.data.notes, midi_path: res.data.midi_path };
}

export async function downloadMidi(midiPath: string): Promise<void> {
  const encodedPath = encodeURIComponent(midiPath);

  const { data } = await API.get<Blob>("/download-midi/", {
    params: { path: encodedPath },
    responseType: "blob",
  });

  const url = window.URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = "extracted_melody.mid";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
