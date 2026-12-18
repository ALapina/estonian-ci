// Word logic shared by the scripts and the site: lemmas of tokens, levels, Aste, the kõnekeel list,
// what a text may count as known (DESIGN.md 4), the CEFR make-up of a story (DESIGN.md 5 item 7)
// and the content hash that keeps a review badge honest (DESIGN.md 6.4). Pure functions: callers pass
// the data files in, so the same code runs in Node scripts and in Astro pages.

import type {
  AsteFile,
  BaseFile,
  KonekeelFile,
  KonekeelWord,
  Level,
  PlanEntry,
  TextEntry,
  Token,
} from './types';

/** Lemmas of a token in lower case: the first analysis, then the others Vabamorf kept. */
export const lemmasOf = (t: Token): string[] =>
  [t.l, ...(t.alt ?? [])].filter((x): x is string => !!x).map((x) => x.toLowerCase());

/**
 * A token that counts as a word for the unknown-word rules: not punctuation (Z), not a proper name (H),
 * not an abbreviation (Y) and not a number.
 */
export const isWord = (t: Token): boolean => t.p !== 'Z' && t.p !== 'H' && t.p !== 'Y' && !/\d/.test(t.f);

/** A token that counts toward the length of a story and toward words read: everything but punctuation. */
export const isCounted = (t: Token): boolean => t.p !== 'Z';

export const storyTokens = (text: TextEntry): Token[] => text.segments.flatMap((s) => s.tokens ?? []);

export const wordCount = (text: TextEntry): number => storyTokens(text).filter(isCounted).length;

/** Lower-case lemma → its lowest etLex level. */
export function levelIndex(base: BaseFile): Map<string, Level> {
  const order: Level[] = ['A1', 'A2', 'B1'];
  const map = new Map<string, Level>();
  for (const l of base.lemmas) {
    const key = l.lemma.toLowerCase();
    const prev = map.get(key);
    if (!prev || order.indexOf(l.level) < order.indexOf(prev)) map.set(key, l.level);
  }
  return map;
}

/** Lower-case lemma → its Aste. */
export function asteIndex(aste: AsteFile): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of aste.steps) for (const l of s.lemmas) map.set(l, s.aste);
  return map;
}

/** Every lemma and spelling of the kõnekeel list → its word. */
export function konekeelIndex(file: KonekeelFile): Map<string, KonekeelWord> {
  const map = new Map<string, KonekeelWord>();
  for (const w of file.words) for (const key of [w.lemma, ...w.forms]) map.set(key.toLowerCase(), w);
  return map;
}

/** The kõnekeel word a token is, matched by surface form first, then by lemma. */
export function konekeelOf(t: Token, index: Map<string, KonekeelWord>): KonekeelWord | undefined {
  return index.get(t.f.toLowerCase()) ?? lemmasOf(t).map((l) => index.get(l)).find(Boolean);
}

/** Words of a lemma: "nõus olema" → ["nõus", "olema"]. */
export const seqOf = (lemma: string): string[] => lemma.toLowerCase().split(/\s+/);

/**
 * How many times a lemma occurs in the tokens. A multiword lemma ("nõus olema") occurs when all its
 * words appear, in any order, within a window of its length + 3 tokens; the window then moves past it.
 * A word of the kõnekeel list also matches by surface form.
 */
export function countOccurrences(lemma: string, tokens: Token[], konekeel?: Map<string, KonekeelWord>): number {
  const seq = seqOf(lemma);
  const words = tokens.filter((t) => t.p !== 'Z');
  const matches = (t: Token, x: string) =>
    lemmasOf(t).includes(x) || t.f.toLowerCase() === x || (konekeel?.get(t.f.toLowerCase())?.lemma === x);
  if (seq.length === 1) return words.filter((t) => matches(t, seq[0]!)).length;
  const width = seq.length + 3;
  let n = 0;
  for (let i = 0; i < words.length; i++) {
    if (!seq.some((x) => matches(words[i]!, x))) continue;
    const window = words.slice(i, i + width);
    if (seq.every((x) => window.some((t) => matches(t, x)))) {
      n++;
      i += width - 1;
    }
  }
  return n;
}

export interface VocabData {
  base: BaseFile;
  aste: AsteFile;
  konekeel: KonekeelFile;
}

/** What a text introduces, from the text itself or, before it is written, from its plan entry. */
export interface Introduction {
  id: string;
  aste: number;
  /** Planned words of the text's Aste. */
  newWords: string[];
  borrowed: string[];
  colloquial: string[];
}

export function introductionOf(text: TextEntry): Introduction {
  const of = (kind: string) => text.newWords.filter((w) => w.kind === kind).map((w) => w.lemma.toLowerCase());
  return { id: text.id, aste: text.aste, newWords: of('new'), borrowed: of('borrowed'), colloquial: of('colloquial') };
}

export function introductionOfPlan(entry: PlanEntry): Introduction {
  const lower = (xs: string[]) => xs.map((x) => x.toLowerCase());
  return {
    id: entry.id,
    aste: entry.aste,
    newWords: lower(entry.newWords),
    borrowed: lower(entry.borrowed),
    colloquial: lower(entry.colloquial),
  };
}

/**
 * Lemmas a text of Aste `aste` and id `id` counts as known (DESIGN.md 4.1, 4.4): every A1 lemma, the
 * lemmas of Aste 1 to aste-1, the planned words of earlier texts of Aste up to `aste`, and the borrowed
 * and colloquial words of every earlier text. "Earlier" means a lower id. The text's own glossed words
 * are added by the caller.
 */
export function knownLemmas(id: string, aste: number, vocab: VocabData, earlier: Introduction[]): Set<string> {
  const known = new Set<string>();
  for (const l of vocab.base.lemmas) if (l.level === 'A1') known.add(l.lemma.toLowerCase());
  for (const s of vocab.aste.steps) if (s.aste < aste) for (const l of s.lemmas) known.add(l);
  for (const e of earlier) {
    if (e.id >= id) continue;
    if (e.aste <= aste) for (const l of e.newWords) known.add(l);
    for (const l of [...e.borrowed, ...e.colloquial]) known.add(l);
  }
  return known;
}

/**
 * A token is known when any of its lemmas is known, or when it is a compound whose parts are all known.
 * A part may be the stem of a plural-only lemma: "jõulu" in "jõuluvana" is known when "jõulud" is.
 */
export function isKnown(t: Token, known: Set<string>): boolean {
  if (lemmasOf(t).some((l) => known.has(l))) return true;
  return !!t.parts?.length && t.parts.every((p) => known.has(p.toLowerCase()) || known.has(`${p.toLowerCase()}d`));
}

export type MakeupKey = Level | 'other';
export type Makeup = Record<MakeupKey, number>;

/**
 * Share of story tokens by etLex level, in whole percent (DESIGN.md 5 item 7). Names, numbers and
 * punctuation are left out. A compound missing from etLex takes the highest level of its parts when
 * every part is listed; anything else, the kõnekeel words included, is "other".
 */
export function cefrMakeup(tokens: Token[], levels: Map<string, Level>): Makeup {
  const order: Level[] = ['A1', 'A2', 'B1'];
  const counts: Makeup = { A1: 0, A2: 0, B1: 0, other: 0 };
  const words = tokens.filter(isWord);
  for (const t of words) {
    const direct = lemmasOf(t)
      .map((l) => levels.get(l))
      .filter((x): x is Level => !!x)
      .sort((a, b) => order.indexOf(a) - order.indexOf(b))[0];
    let level: MakeupKey = direct ?? 'other';
    if (!direct && t.parts?.length) {
      const partLevels = t.parts.map((p) => levels.get(p.toLowerCase()));
      if (partLevels.every(Boolean)) level = partLevels.sort((a, b) => order.indexOf(b!) - order.indexOf(a!))[0]!;
    }
    counts[level]++;
  }
  const total = words.length || 1;
  const pct = (n: number) => Math.round((n / total) * 100);
  return { A1: pct(counts.A1), A2: pct(counts.A2), B1: pct(counts.B1), other: pct(counts.other) };
}

/**
 * Hash of the Estonian content a reviewer checks: title, story and questions (DESIGN.md 6.4).
 * cyrb53, as 14 hex digits; stable across Node and browsers.
 */
export function contentHash(text: TextEntry): string {
  const s = JSON.stringify([
    text.title,
    text.segments.map((g) => [g.speaker, g.text]),
    text.questions.map((q) => [q.text, q.options, q.answer, q.explanation]),
  ]);
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

/** True when the text has a review and has not changed since. */
export const isReviewed = (text: TextEntry): boolean => !!text.review && text.review.hash === contentHash(text);

/** The curve of DESIGN.md 4.2. */
export interface CurveRow {
  length: [number, number];
  newWords: [number, number];
  grammar: string;
}

export function curveFor(aste: number): CurveRow {
  if (aste <= 1) return { length: [120, 200], newWords: [5, 6], grammar: 'present tense, simple sentences' };
  if (aste <= 3) return { length: [200, 300], newWords: [6, 8], grammar: 'past tense, clauses with et, kui' };
  if (aste <= 5) return { length: [300, 400], newWords: [7, 8], grammar: 'impersonal -takse/-ti, peab, võib, conditional -ks' };
  if (aste <= 7) return { length: [400, 500], newWords: [8, 10], grammar: 'complex sentences, -des, -mata' };
  return { length: [500, 700], newWords: [8, 10], grammar: 'freer' };
}

/**
 * Length range of a format within its Aste (DESIGN.md 3.2): dialogues take the lower 60% of the
 * range, stories the middle 60%, explainers the upper 60%, so neighbouring formats overlap.
 */
export function lengthFor(aste: number, format: TextEntry['format']): [number, number] {
  const [a, b] = curveFor(aste).length;
  const w = b - a;
  const r = (x: number) => Math.round(x);
  if (format === 'dialogue') return [a, r(a + 0.6 * w)];
  if (format === 'explainer') return [r(a + 0.4 * w), b];
  return [r(a + 0.2 * w), r(a + 0.8 * w)];
}

export const MAX_BORROWED = 2;
export const MAX_COLLOQUIAL = 3;
export const UNKNOWN_SHARE = 0.02;
