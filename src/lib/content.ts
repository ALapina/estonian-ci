// Content for the pages: texts, series, topics, characters and vocabulary, read at build time.

import asteJson from '../../content/vocab/aste.json';
import baseJson from '../../content/vocab/base.json';
import charactersJson from '../../content/characters.json';
import type { Msg } from './i18n';
import konekeelJson from '../../content/vocab/konekeel.json';
import lexiconJson from '../../content/vocab/lexicon.json';
import seriesJson from '../../content/series.json';
import topicsJson from '../../content/topics.json';
import type {
  AsteFile,
  BaseFile,
  Character,
  Format,
  KonekeelFile,
  LexiconEntry,
  Segment,
  Series,
  TextEntry,
  Topic,
} from './types';
import {
  asteIndex,
  cefrMakeup,
  isReviewed,
  isWord,
  lemmasOf,
  levelIndex,
  storyTokens,
  wordCount,
  type Makeup,
} from './words';

const textModules = import.meta.glob<TextEntry>('../../content/texts/*.json', { eager: true, import: 'default' });

export const characters = charactersJson as Record<string, Character>;
export const seriesList = seriesJson as Series[];
export const topics = topicsJson as Topic[];
export const lexicon = lexiconJson as Record<string, LexiconEntry>;
const base = baseJson as unknown as BaseFile;
const aste = asteJson as AsteFile;
const konekeel = konekeelJson as KonekeelFile;
const levels = levelIndex(base);
const astes = asteIndex(aste);

export function allTexts(): TextEntry[] {
  return Object.values(textModules).sort((a, b) => a.id.localeCompare(b.id));
}

export const topicById = new Map(topics.map((t) => [t.id, t]));
export const seriesById = new Map(seriesList.map((s) => [s.id, s]));

/** Topic id → its label in each interface language. */
export const topicLabels: Record<string, Msg> = Object.fromEntries(topics.map((t) => [t.id, { en: t.en, ru: t.ru, et: t.et }]));

/** Consecutive segments with the same `para` form one paragraph. */
export function paragraphs(text: TextEntry): { seg: Segment; index: number }[][] {
  const out: { seg: Segment; index: number }[][] = [];
  text.segments.forEach((seg, index) => {
    const last = out.at(-1);
    if (last && last[0]!.seg.para === seg.para) last.push({ seg, index });
    else out.push([{ seg, index }]);
  });
  return out;
}

export function makeup(text: TextEntry): Makeup {
  return cefrMakeup(storyTokens(text), levels);
}

export const words = wordCount;
export const reviewed = isReviewed;

/**
 * Words of this text that other texts introduced and that are not A1: what a reader who starts with
 * this text may not know yet. Shown under the new words, with the lexicon's translations.
 */
export function wordsFromOtherTexts(text: TextEntry): { lemma: string; entry: LexiconEntry; aste: number | null }[] {
  const own = new Set(text.newWords.map((w) => w.lemma.toLowerCase()));
  const seen = new Set<string>();
  const out: { lemma: string; entry: LexiconEntry; aste: number | null }[] = [];
  for (const t of storyTokens(text)) {
    if (!isWord(t)) continue;
    for (const l of lemmasOf(t)) {
      const entry = lexicon[l];
      if (!entry || own.has(l) || seen.has(l) || entry.introducedIn === text.id || levels.get(l) === 'A1') continue;
      seen.add(l);
      out.push({ lemma: l, entry, aste: astes.get(l) ?? null });
    }
  }
  return out;
}

export const konekeelWords = konekeel.words;

/** Text card data for the library and series pages. */
export interface TextCard {
  id: string;
  title: string;
  format: Format;
  aste: number;
  topics: string[];
  series: { id: string; title: string; episode: number } | null;
  words: number;
  reviewed: boolean;
  href: string;
}

export function card(text: TextEntry, href: string): TextCard {
  const s = text.series ? seriesById.get(text.series.id) : undefined;
  return {
    id: text.id,
    title: text.title,
    format: text.format,
    aste: text.aste,
    topics: text.topics,
    series: s && text.series ? { id: s.id, title: s.title, episode: text.series.episode } : null,
    words: wordCount(text),
    reviewed: isReviewed(text),
    href,
  };
}
