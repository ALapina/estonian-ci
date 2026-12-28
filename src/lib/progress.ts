/**
 * The reader's progress (DESIGN.md 7), computed in the browser from the event log summary and the
 * per-text lemma lists that the Progress page carries (src/lib/progress-data.ts builds them):
 * - Tase, the reader's level by words read, with the next threshold (7.3);
 * - the CEFR bars: for A1, A2 and B1, the lemmas met and the lemmas familiar (7.2);
 * - the history by day.
 * Pure functions with no imports of content, so the island stays small.
 */

import { TASE } from './i18n';
import { dayOf, type Summary } from './state';
import type { Level } from './types';

export const CEFR_LEVELS: Level[] = ['A1', 'A2', 'B1'];
/** DESIGN.md 7.2: familiar means met in at least 4 different texts, like `KNOWN_AFTER` in words.ts (4.3). */
export const FAMILIAR_TEXTS = 4;
/** DESIGN.md 7.2: familiar with 80% of a level's lemmas is the guide for a confident reader of that level. */
export const CONFIDENT_SHARE = 0.8;

/** What the Progress page carries about the texts, as JSON in the page. */
export interface ProgressData {
  /** Distinct lemmas of each list, each lemma at its lowest level. */
  totals: Record<Level, number>;
  /** Level of every lemma that occurs in some text, by lemma index: "0" A1, "1" A2, "2" B1. */
  levels: string;
  texts: Record<
    string,
    {
      title: string;
      /** Indices of the lemmas that occur in the story, each once. */
      lemmas: number[];
    }
  >;
}

export interface TaseState {
  /** 1-7. */
  tase: number;
  from: number;
  /** Words read at which the next Tase starts, or null at the top. */
  next: number | null;
  /** Share of the way from this Tase to the next, 0-1; 1 at the top. */
  share: number;
}

export function taseOf(words: number): TaseState {
  let i = 0;
  while (i + 1 < TASE.length && words >= TASE[i + 1]!.from) i++;
  const from = TASE[i]!.from;
  const next = TASE[i + 1]?.from ?? null;
  return { tase: i + 1, from, next, share: next === null ? 1 : (words - from) / (next - from) };
}

export interface LevelProgress {
  met: number;
  familiar: number;
  total: number;
}

/**
 * Lemmas met and familiar per level (DESIGN.md 7.2). A text counts once, however often it was read.
 */
export function cefrProgress(data: ProgressData, summary: Summary): Record<Level, LevelProgress> {
  const n = data.levels.length;
  const texts = new Uint16Array(n);
  for (const [id, p] of Object.entries(summary.texts)) {
    const t = data.texts[id];
    if (!p.reads.length || !t) continue;
    for (const i of t.lemmas) texts[i]++;
  }
  const out = Object.fromEntries(CEFR_LEVELS.map((l) => [l, { met: 0, familiar: 0, total: data.totals[l] }])) as Record<Level, LevelProgress>;
  for (let i = 0; i < n; i++) {
    if (!texts[i]) continue;
    const level = CEFR_LEVELS[Number(data.levels[i])]!;
    out[level].met++;
    if (texts[i]! >= FAMILIAR_TEXTS) out[level].familiar++;
  }
  return out;
}

export interface DayEntry {
  /** Local day, YYYY-MM-DD. */
  day: string;
  words: number;
  /** Texts read that day in reading order; `again` marks a reread. */
  texts: { id: string; again: boolean }[];
}

/** Words read and texts per local day, most recent first. */
export function historyByDay(summary: Summary): DayEntry[] {
  const days = new Map<string, DayEntry>();
  const reads = Object.entries(summary.texts).flatMap(([id, p]) => p.reads.map((r, i) => ({ id, at: r.at, words: r.words, again: i > 0 })));
  for (const r of reads.sort((a, b) => a.at.localeCompare(b.at))) {
    const day = dayOf(r.at);
    const entry = days.get(day) ?? { day, words: 0, texts: [] };
    entry.words += r.words;
    entry.texts.push({ id: r.id, again: r.again });
    days.set(day, entry);
  }
  return [...days.values()].sort((a, b) => b.day.localeCompare(a.day));
}

export interface Totals {
  textsRead: number;
  rereads: number;
  days: number;
}

export function totals(summary: Summary): Totals {
  const reads = Object.values(summary.texts).map((p) => p.reads.length);
  const textsRead = reads.filter((n) => n > 0).length;
  const all = reads.reduce((a, b) => a + b, 0);
  const days = new Set(Object.values(summary.texts).flatMap((p) => p.reads.map((r) => dayOf(r.at)))).size;
  return { textsRead, rereads: all - textsRead, days };
}
