// Content for the pages: texts, series, topics, characters and vocabulary, read at build time.

import baseJson from '../../content/vocab/base.json';
import coreJson from '../../content/vocab/core.json';
import charactersJson from '../../content/characters.json';
import type { Msg } from './i18n';
import konekeelJson from '../../content/vocab/konekeel.json';
import lexiconJson from '../../content/vocab/lexicon.json';
import seriesJson from '../../content/series.json';
import topicsJson from '../../content/topics.json';
import type {
  BaseFile,
  Character,
  CoreFile,
  Format,
  KonekeelFile,
  LexiconEntry,
  Segment,
  Series,
  TextEntry,
  Topic,
} from './types';
import {
  cefrMakeup,
  isReviewed,
  knownLemmas,
  konekeelIndex,
  levelIndex,
  metBefore,
  storyTokens,
  unknownWords,
  wordCount,
  type Makeup,
} from './words';

const textModules = import.meta.glob<TextEntry>('../../content/texts/*.json', { eager: true, import: 'default' });

export const characters = charactersJson as Record<string, Character>;
export const seriesList = seriesJson as Series[];
export const topics = topicsJson as Topic[];
export const lexicon = lexiconJson as Record<string, LexiconEntry>;
const base = baseJson as unknown as BaseFile;
const konekeel = konekeelJson as KonekeelFile;
const levels = levelIndex(base);
const kk = konekeelIndex(konekeel);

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
 * Words of this text that earlier texts introduced and the reader has met in fewer than 4 texts so far
 * (DESIGN.md 4.3). Shown under the new words, with the lexicon's translations.
 */
export function learningWords(text: TextEntry): { form: string; lemma: string; entry: LexiconEntry }[] {
  const all = allTexts();
  const known = knownLemmas(metBefore(text.id, all, kk), coreJson as CoreFile);
  const names = new Set([...Object.values(characters), ...Object.values(text.cast ?? {})].map((c) => c.name.toLowerCase()));
  const glossed = new Set(all.filter((t) => t.id < text.id).flatMap((t) => t.newWords.map((w) => w.lemma.toLowerCase())));
  return unknownWords(text, known, names, glossed, kk).learning.flatMap(({ form, lemma }) => {
    const entry = lexicon[lemma];
    return entry ? [{ form, lemma, entry }] : [];
  });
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
