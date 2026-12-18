// Turns a text into the segments of its audio file (DESIGN.md 3.4 and 8): story.mp3 from `segments`.

import type { Character, SpeakerId, TextEntry } from '../../src/lib/types.ts';
import { normaliseVoice } from './tts-synth.ts';
import { synthesisChunks, toSpoken } from './tts-text.ts';

/** What a timing entry points at, so the site can highlight it: an index in `TextEntry.segments`. */
export type SegmentRef = { segment: number };

export interface PlannedSegment {
  at: SegmentRef;
  voice: string;
  /** The displayed text of the segment. */
  display: string;
  /** The spoken text in pieces of at most about 250 characters, one API request each. */
  chunks: string[];
}

/** A file is a list of paragraphs, and a paragraph is a list of segments. */
export type PlannedFile = PlannedSegment[][];

/** Start and end in seconds of a segment in its file. */
export type SegmentTiming = SegmentRef & { start: number; end: number };

export interface FileTimings {
  /** File name next to timings.json. */
  file: string;
  /** Seconds. */
  duration: number;
  /** Every segment in order. */
  segments: SegmentTiming[];
}

/** public/audio/<id>/timings.json */
export interface Timings {
  story: FileTimings;
}

export function segment(at: SegmentRef, voice: string, display: string): PlannedSegment {
  const spoken = toSpoken(display);
  if (!spoken) throw new Error(`empty text at ${JSON.stringify(at)}`);
  return { at, voice, display, chunks: synthesisChunks(spoken) };
}

/** The voice of a speaker: content/characters.json first, then the text's own `cast`. */
export function voiceOf(speaker: SpeakerId, text: TextEntry, characters: Record<SpeakerId, Character>): string {
  const recurring = characters[speaker];
  const local = text.cast?.[speaker];
  if (recurring && local && local.voice !== recurring.voice) {
    throw new Error(`${text.id}: cast entry "${speaker}" has voice ${local.voice}, but content/characters.json has ${recurring.voice}`);
  }
  const character = recurring ?? local;
  if (!character) throw new Error(`${text.id}: speaker "${speaker}" is in neither content/characters.json nor the text's cast`);
  return normaliseVoice(character.voice, `${text.id}: speaker "${speaker}"`);
}

/** Story audio: one segment per entry of `segments`; a change of `para` starts a paragraph. */
export function planStory(text: TextEntry, characters: Record<SpeakerId, Character>): PlannedFile {
  if (!Array.isArray(text.segments) || text.segments.length === 0) throw new Error(`${text.id}: the text has no segments`);
  const file: PlannedFile = [];
  text.segments.forEach((seg, i) => {
    const planned = segment({ segment: i }, voiceOf(seg.speaker, text, characters), seg.text);
    if (i === 0 || seg.para !== text.segments[i - 1]!.para) file.push([planned]);
    else file[file.length - 1]!.push(planned);
  });
  return file;
}

/** Speakers of a story that share a voice; DESIGN.md 3.4 allows none. */
export function sharedVoices(text: TextEntry, characters: Record<SpeakerId, Character>): string[] {
  const byVoice = new Map<string, Set<SpeakerId>>();
  for (const seg of text.segments) {
    const voice = voiceOf(seg.speaker, text, characters);
    byVoice.set(voice, (byVoice.get(voice) ?? new Set()).add(seg.speaker));
  }
  return [...byVoice].filter(([, speakers]) => speakers.size > 1).map(([voice, speakers]) => `${[...speakers].join(', ')} share the voice ${voice}`);
}
