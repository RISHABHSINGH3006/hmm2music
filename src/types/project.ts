import type { Note } from "./music";

export interface Project {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  instrument: string;
  bpm: number;
  notes: Note[];
}
