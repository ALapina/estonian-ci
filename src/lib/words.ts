// Word logic shared by the scripts and the site: lemmas of tokens, levels, Aste, the kõnekeel list,
// what a text may count as known (DESIGN.md 4), the CEFR make-up of a story (DESIGN.md 5 item 7)
// and the content hash that keeps a review badge honest (DESIGN.md 6.4). Pure functions: callers pass
// the data files in, so the same code runs in Node scripts and in Astro pages.

import type {
  AsteFile,
  BaseFile,
  CoreFile,
  KonekeelFile,
  KonekeelWord,
  Level,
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
  core: CoreFile;
}

/** What a text introduces. */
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

/** A word counts as known once the reader has met it in this many texts (DESIGN.md 4.3). */
export const KNOWN_AFTER = 4;

/** Multiword lemmas ("aru saama") among the glossary lines of the texts. */
export const phrasesOf = (texts: TextEntry[]): string[] => [
  ...new Set(texts.flatMap((t) => t.newWords.map((w) => w.lemma.toLowerCase())).filter((l) => l.includes(' '))),
];

/** Lower-case lemma → in how many texts before `id` (lower ids) the story uses it. */
export function metBefore(id: string, texts: TextEntry[], konekeel: Map<string, KonekeelWord>): Map<string, number> {
  const met = new Map<string, number>();
  const phrases = phrasesOf(texts);
  for (const text of texts) {
    if (text.id >= id) continue;
    const tokens = storyTokens(text);
    const lemmas = new Set(tokens.filter(isWord).flatMap((t) => [...lemmasOf(t), konekeelOf(t, konekeel)?.lemma ?? '']));
    for (const p of phrases) if (countOccurrences(p, tokens) > 0) lemmas.add(p);
    lemmas.delete('');
    for (const l of lemmas) met.set(l, (met.get(l) ?? 0) + 1);
  }
  return met;
}

/**
 * Lemmas a text counts as known (DESIGN.md 4.3): the core words, and every word the reader has met in
 * at least KNOWN_AFTER earlier texts. The Aste of a word does not matter here.
 */
export function knownLemmas(met: Map<string, number>, core: CoreFile): Set<string> {
  const known = new Set(core.core);
  for (const [l, n] of met) if (n >= KNOWN_AFTER) known.add(l);
  return known;
}

/** Words that take no new-word place although they are glossed. An A1 word outside the core does take one. */
export const isFamiliar = (lemma: string, core: CoreFile): boolean => core.familiar.includes(lemma);

/**
 * The words of a story that are not known, apart from the text's own glossary lines. `glossed` holds the
 * lemmas that earlier texts glossed. A word in it is still being learned; the others have no gloss anywhere.
 * An unknown compound without a line of its own stands for its unknown parts ("toidupood" → "toit").
 */
export function unknownWords(
  text: TextEntry,
  known: Set<string>,
  names: Set<string>,
  glossed: Set<string>,
  konekeel: Map<string, KonekeelWord>,
): { learning: { lemma: string; form: string }[]; missing: Token[] } {
  const tokens = storyTokens(text);
  const own = new Set(text.newWords.map((w) => w.lemma.toLowerCase()));
  const inPhrase = (t: Token, lemma: string) => seqOf(lemma).some((x) => lemmasOf(t).includes(x) || t.f.toLowerCase() === x);
  const phrases = [...own, ...glossed].filter((l) => l.includes(' ') && countOccurrences(l, tokens) > 0);
  const learning = new Map<string, string>();
  const missing: Token[] = [];
  for (const t of tokens) {
    if (!isWord(t) || names.has(t.f.toLowerCase()) || lemmasOf(t).some((l) => names.has(l)) || isKnown(t, known)) continue;
    const keys = [...lemmasOf(t), t.f.toLowerCase(), konekeelOf(t, konekeel)?.lemma ?? ''].filter(Boolean);
    if (keys.some((k) => own.has(k))) continue;
    const phrase = phrases.find((p) => inPhrase(t, p));
    if (phrase) {
      if (!own.has(phrase) && !known.has(phrase) && !learning.has(phrase)) learning.set(phrase, t.f);
      continue;
    }
    const key = keys.find((k) => glossed.has(k));
    if (key) {
      if (!learning.has(key)) learning.set(key, t.f);
      continue;
    }
    const parts = (t.parts ?? []).map((p) => p.toLowerCase()).filter((p) => ![known, own].some((set) => set.has(p) || set.has(`${p}d`) || set.has(`${p}ud`)));
    if (t.parts?.length && parts.every((p) => glossed.has(p))) {
      for (const p of parts) if (!learning.has(p)) learning.set(p, t.f);
      continue;
    }
    missing.push(t);
  }
  return { learning: [...learning].map(([lemma, form]) => ({ lemma, form })), missing };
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

/** The curve of DESIGN.md 4.2: the same length at every Aste for now, whatever the format. */
export interface CurveRow {
  length: [number, number];
  grammar: string;
}

export function curveFor(aste: number): CurveRow {
  if (aste <= 0) return { length: [100, 130], grammar: 'present tense, one short main clause a sentence, now and then with sest or kui' };
  const length: [number, number] = [120, 180];
  if (aste === 1) return { length, grammar: 'present tense, simple past for facts and memories, short clauses' };
  if (aste <= 3) return { length, grammar: 'past tense, clauses with et, kui, kes, mis' };
  if (aste <= 5) return { length, grammar: 'impersonal -takse/-ti, peab, võib, conditional -ks' };
  if (aste <= 7) return { length, grammar: 'complex sentences, -des, -mata' };
  return { length, grammar: 'freer' };
}

/** New words of a text: every glossary line except the familiar words (DESIGN.md 4.2). */
export function newWordLimit(aste: number, words: number): number {
  if (aste <= 0) return 1;
  return words <= 150 ? 2 : words <= 200 ? 3 : 4;
}

/** Every word a reader may have to look up: the text's own glossary and the words still being learned. */
export const glossLimit = (words: number): number => Math.max(4, Math.floor(words * 0.04));

/** One text in every this many has no new words at all (DESIGN.md 4.2). */
export const REST_EVERY = 3;

export const MAX_BORROWED = 2;
/** A new or borrowed word occurs this often in the story that introduces it; a colloquial one twice. */
export const MIN_OCCURRENCES = 3;
