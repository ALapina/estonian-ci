// Data contracts shared by the site (src/) and the scripts (scripts/).
// DESIGN.md sections 3-6 explain the fields; docs/writing-texts.md says how writers fill them.

export type Level = 'A1' | 'A2' | 'B1';

/** One etLex lemma (content/vocab/base.json). */
export interface BaseLemma {
  lemma: string;
  level: Level;
  /** etLex part of speech code, e.g. "S" (noun), "V" (verb). */
  pos: string;
  etlexId: number;
  ekilexId: number | null;
  /** etLex specification for homonyms; empty when none. */
  specification: string;
}

export interface BaseFile {
  source: string;
  licence: string;
  url: string;
  fetchedAt: string;
  counts: Record<string, number>;
  lemmas: BaseLemma[];
}

/** content/vocab/frequency.json: ühendkorpus 2021 counts of our lemmas, keyed by lower-case lemma. */
export interface FrequencyFile {
  source: string;
  citation: string;
  licence: string;
  url: string;
  fetchedAt: string;
  corpusTokens: number;
  note: string;
  counts: Record<string, number>;
}

/** One word of the kõnekeel list (content/vocab/konekeel.json), DESIGN.md 4.4. */
export interface KonekeelWord {
  /** The lemma Vabamorf gives, lower case. */
  lemma: string;
  /** Spellings the check accepts besides the lemma, lower case. */
  forms: string[];
  ru: string;
  en: string;
  /** etLex level when etLex lists the word, else null. */
  etlex: Level | null;
  note?: string;
}

export interface KonekeelFile {
  about: string;
  words: KonekeelWord[];
}

/** One Aste of content/vocab/aste.json, DESIGN.md 4.1. */
export interface AsteStep {
  aste: number;
  level: 'A2' | 'B1';
  /** Lower-case lemmas, most frequent first; lemmas missing from the frequency list come last. */
  lemmas: string[];
}

/** content/vocab/core.json, DESIGN.md 4.3: the words a reader brings along. */
export interface CoreFile {
  about: string;
  /** Known from the first text. */
  core: string[];
  /** A2 and B1 words the predecessor's texts used often: no new-word place, but glossed until known. */
  familiar: string[];
}

export interface AsteFile {
  about: string;
  builtAt: string;
  steps: AsteStep[];
}

/** Formats of DESIGN.md 3.2. */
export type Format = 'story' | 'dialogue' | 'explainer';
export const FORMATS: Format[] = ['story', 'dialogue', 'explainer'];

/** A speaker id is a key of content/characters.json or of a text's `cast`. */
export type SpeakerId = string;

export interface Character {
  /** Display name in Estonian. */
  name: string;
  /** TartuNLP voice, e.g. "peeter" (DESIGN.md 3.4, 8). */
  voice: string;
  /** One line about the character, in English. */
  note?: string;
}

/** One token of annotated text. Punctuation has lemma null. */
export interface Token {
  f: string;
  l: string | null;
  /** Vabamorf part of speech: S noun, V verb, H proper name, N numeral, Z punctuation, I interjection, ... */
  p?: string;
  /** Other lemmas Vabamorf kept for an ambiguous token. */
  alt?: string[];
  /** Lemmas of the parts of a compound: "lennujaam" -> ["lend", "jaam"]. */
  parts?: string[];
}

/** One sentence of narration, or one line of a character. Audio is synthesised per segment. */
export interface Segment {
  speaker: SpeakerId;
  text: string;
  /** Paragraph index; consecutive segments with the same index form one paragraph. */
  para: number;
  tokens?: Token[];
}

/**
 * Why a word is glossed (DESIGN.md 4.1, 4.3, 4.4):
 * new: a planned new word of the text's own Aste or an earlier one, or an A1 word outside the core;
 * borrowed: topic borrowing, a planned word from a later Aste (at most 2 per text);
 * colloquial: a word of the kõnekeel list;
 * extra: an unplanned word that no earlier text glossed. All kinds count against the limit; only a
 *   familiar word (content/vocab/core.json) is an extra that takes no place.
 * Words that earlier texts glossed and the reader has not met in 4 texts are listed by the page itself.
 */
export type NewWordKind = 'new' | 'borrowed' | 'colloquial' | 'extra';

/** A glossary line: `lennujaamas ← lennujaam — аэропорт / airport`. */
export interface NewWord {
  /** The form as it first appears in the story. */
  form: string;
  /** The lemma, lower case, as Vabamorf gives it; a multiword lemma as in etLex ("nõus olema"). */
  lemma: string;
  ru: string;
  en: string;
  kind: NewWordKind;
}

/** choice: three options; truefalse: options exactly ["õige", "vale"] (DESIGN.md 5 item 5). */
export type QuestionType = 'choice' | 'truefalse';

export interface Question {
  type: QuestionType;
  /** Estonian; paraphrases the text rather than quoting it. */
  text: string;
  options: string[];
  /** Index of the one correct option. */
  answer: number;
  /** Short explanation in simple Estonian, shown after an answer. */
  explanation: string;
}

/** One entry of the Allikad block (DESIGN.md 6.3). */
export interface SourceLink {
  /** As the source titles itself, usually Estonian. */
  title: string;
  url: string;
  /** Site or publisher, e.g. "Vikipeedia", "ERR". */
  site: string;
}

/**
 * Human review (DESIGN.md 6.4). The reviewer is never named. `hash` is the content hash of the text
 * when it was reviewed; when the text changes, the hash no longer matches and the badge goes away.
 */
export interface Review {
  /** ISO date of the review. */
  date: string;
  hash: string;
}

export interface TextEntry {
  /** Permanent id in order of writing: "0001". Never changes once published. */
  id: string;
  title: string;
  format: Format;
  /** Text difficulty, 0-20 (DESIGN.md 4.1); 0 is the light entry. */
  aste: number;
  /** Topic ids of content/topics.json. */
  topics: string[];
  series?: { id: string; episode: number };
  /** ISO date of first publication. */
  published: string;
  /** Characters of this text only: speaker id → character. */
  cast?: Record<SpeakerId, Character>;
  segments: Segment[];
  newWords: NewWord[];
  questions: Question[];
  /** Allikad; required for explainers, optional for stories with real details. */
  sources: SourceLink[];
  /** Absent until a human reviewer has checked the text. */
  review?: Review;
  audio?: {
    story: string;
    timings: string;
    /** A hash of the MP3 and the timings, added to their URLs, so a new recording never meets an old offline copy. */
    version: string;
  };
}

/** One planned text of a batch (content/plan.json), DESIGN.md 12 step 2. */
export interface PlanEntry {
  /** The text id the entry will be written as. */
  id: string;
  aste: number;
  format: Format;
  topics: string[];
  series?: { id: string; episode: number };
  /** Candidates for the new words, lower-case lemmas: the text takes as many as its limit allows (DESIGN.md 4.2). */
  newWords: string[];
  /** Topic borrowing: at most 2 lemmas from a later Aste. */
  borrowed: string[];
  /** Words of the kõnekeel list, at most 3 per dialogue. */
  colloquial: string[];
  /** Words introduced earlier that this text may bring back; a word no text has introduced yet is skipped. */
  repeat: string[];
  characters: SpeakerId[];
  /** In English: who, where, what happens. */
  idea: string;
}

export interface Plan {
  about: string;
  entries: PlanEntry[];
}

/** content/topics.json */
export interface Topic {
  id: string;
  group: 'estonia' | 'travel' | 'life';
  et: string;
  en: string;
  ru: string;
}

/** content/series.json; the series memory for writers is series/<id>.md. */
export interface Series {
  id: string;
  /** Estonian title. */
  title: string;
  summary: { en: string; ru: string; et: string };
  /** Recurring characters, ids of content/characters.json. */
  characters: SpeakerId[];
  /** Planned number of episodes. */
  planned: number;
}

/** content/vocab/lexicon.json maps a lower-case lemma to our translation and the text that introduced it. */
export interface LexiconEntry {
  ru: string;
  en: string;
  kind: NewWordKind;
  introducedIn: string;
}
