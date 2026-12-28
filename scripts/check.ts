// Checks for texts (DESIGN.md 6.1).
//   pnpm check [id...]     blocking checks for the given texts (default: every text); exit 1 on failure
//   pnpm check --report    course report: the introduced words that have not reached 4 texts yet
//   pnpm check --learning <id>   the words still being learned before this text, the best ones to repeat
// Texts must be annotated first: uv run scripts/lemmatize.py --texts <id...>

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import type { AsteFile, BaseFile, Character, CoreFile, KonekeelFile, Plan, Series, TextEntry, Topic } from '../src/lib/types';
import { FORMATS } from '../src/lib/types';
import {
  asteIndex,
  contentHash,
  countOccurrences,
  curveFor,
  glossLimit,
  introductionOf,
  isFamiliar,
  KNOWN_AFTER,
  knownLemmas,
  konekeelIndex,
  konekeelOf,
  lemmasOf,
  levelIndex,
  MAX_BORROWED,
  metBefore,
  MIN_OCCURRENCES,
  newWordLimit,
  REST_EVERY,
  storyTokens,
  unknownWords,
  wordCount,
  type VocabData,
} from '../src/lib/words';

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

const VOICES = new Set(['albert', 'indrek', 'kalev', 'kylli', 'liivika', 'mari', 'meelis', 'peeter', 'tambet', 'vesta']);

const vocab: VocabData = {
  base: read<BaseFile>('content/vocab/base.json'),
  aste: read<AsteFile>('content/vocab/aste.json'),
  konekeel: read<KonekeelFile>('content/vocab/konekeel.json'),
  core: read<CoreFile>('content/vocab/core.json'),
};
const characters = read<Record<string, Character>>('content/characters.json');
const topics = new Set(read<Topic[]>('content/topics.json').map((t) => t.id));
const series = new Map(read<Series[]>('content/series.json').map((s) => [s.id, s]));
const plan: Plan = existsSync('content/plan.json') ? read<Plan>('content/plan.json') : { about: '', entries: [] };

const textFiles = readdirSync('content/texts').filter((f) => /^\d{4}\.json$/.test(f)).sort();
const texts: TextEntry[] = textFiles.map((f) => read<TextEntry>(`content/texts/${f}`));

const astes = asteIndex(vocab.aste);
const levels = levelIndex(vocab.base);
const kk = konekeelIndex(vocab.konekeel);

/** The texts up to this id were rewritten on 28.12.2026 and no longer follow the words of their plan entries (DESIGN.md 14). */
const REWRITTEN = '0034';

/** Lemmas glossed by the texts before `id`. */
const glossedBefore = (id: string): Set<string> =>
  new Set(texts.filter((t) => t.id < id).flatMap((t) => t.newWords.map((w) => w.lemma.toLowerCase())));

/** Longest run of words a question shares with the story, for the paraphrase warning. */
function sharedRun(question: string, story: string): number {
  const words = (s: string) => s.toLowerCase().match(/[\p{L}-]+/gu) ?? [];
  const q = words(question);
  const s = ` ${words(story).join(' ')} `;
  let best = 0;
  for (let i = 0; i < q.length; i++) {
    for (let j = i + best + 1; j <= q.length; j++) {
      if (s.includes(` ${q.slice(i, j).join(' ')} `)) best = j - i;
      else break;
    }
  }
  return best;
}

function checkText(text: TextEntry): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Metadata
  if (!text.title?.trim()) errors.push('no title');
  if (!FORMATS.includes(text.format)) errors.push(`format "${text.format}" is not one of ${FORMATS.join(', ')}`);
  if (!Number.isInteger(text.aste) || text.aste < 0 || text.aste > 20) errors.push(`aste ${text.aste} is not 0-20`);
  if (!text.topics?.length) errors.push('no topics');
  for (const t of text.topics ?? []) if (!topics.has(t)) errors.push(`unknown topic "${t}" (content/topics.json)`);
  if (text.series && !series.has(text.series.id)) errors.push(`unknown series "${text.series.id}" (content/series.json)`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text.published ?? '')) errors.push('published must be an ISO date');

  // Annotation
  if (text.segments.some((s) => !s.tokens)) {
    errors.push(`segments are not annotated: run uv run scripts/lemmatize.py --texts ${text.id}`);
    return { errors, warnings };
  }
  const story = storyTokens(text);

  // Length within the curve for its Aste
  const words = wordCount(text);
  const [min, max] = curveFor(text.aste).length;
  if (words < min || words > max) errors.push(`story has ${words} words; a text of Aste ${text.aste} has ${min}-${max}`);

  // Glossary lines
  const glossed = new Map(text.newWords.map((w) => [w.lemma.toLowerCase(), w]));
  for (const w of text.newWords) {
    if (!w.ru?.trim() || !w.en?.trim()) errors.push(`glossed word "${w.lemma}" needs both a Russian and an English translation`);
    if (!w.form?.trim()) errors.push(`glossed word "${w.lemma}" has no form`);
  }
  if (glossed.size !== text.newWords.length) errors.push('a lemma is glossed twice');

  // Words of this text: new (own Aste or an earlier one), borrowed (later Aste), colloquial (kõnekeel list), extra
  const own = introductionOf(text);
  const extras = text.newWords.filter((w) => w.kind === 'extra').map((w) => w.lemma.toLowerCase());
  const planned = [...own.newWords, ...own.borrowed, ...own.colloquial];
  const met = metBefore(text.id, texts, kk);
  const known = knownLemmas(met, vocab.core);
  const pool = Math.max(1, text.aste);
  for (const l of own.newWords) {
    const a = astes.get(l);
    if (isFamiliar(l, vocab.core)) errors.push(`"${l}" is a familiar word: gloss it with kind extra, it takes no new-word place`);
    else if (levels.get(l) === 'A1') continue;
    else if (!a || a > pool) errors.push(`new word "${l}" is ${a ? `in Aste ${a}` : 'not in any Aste'}, later than Aste ${pool}: kind borrowed`);
  }
  if (own.borrowed.length > MAX_BORROWED) errors.push(`${own.borrowed.length} borrowed words; at most ${MAX_BORROWED}`);
  // A borrowed word comes from a later Aste, or from beyond B1: a topic word etLex does not list ("päkapikk").
  for (const l of own.borrowed) {
    const a = astes.get(l);
    if (levels.get(l) === 'A1') errors.push(`borrowed word "${l}" is A1: kind new`);
    else if (a && a <= pool) errors.push(`borrowed word "${l}" is in Aste ${a}: kind new`);
  }
  for (const l of own.colloquial) if (!kk.has(l)) errors.push(`colloquial word "${l}" is not on the kõnekeel list (content/vocab/konekeel.json)`);
  for (const l of planned) {
    const n = countOccurrences(l, story, kk);
    const least = own.colloquial.includes(l) ? 2 : MIN_OCCURRENCES;
    if (n < least) errors.push(`new word "${l}" occurs ${n} time${n === 1 ? '' : 's'} in the story; at least ${least}`);
  }
  for (const l of extras) if (countOccurrences(l, story, kk) === 0) errors.push(`glossed word "${l}" does not occur in the story`);
  for (const l of [...planned, ...extras]) {
    if (known.has(l)) errors.push(`"${l}" is known here: it needs no glossary line`);
    else if (glossedBefore(text.id).has(l)) errors.push(`"${l}" was glossed in an earlier text: the page lists it by itself, drop the line`);
  }

  // The number of new words. Every glossary line takes a place, except the familiar words.
  const places = [...planned, ...extras.filter((l) => !isFamiliar(l, vocab.core))];
  const maxPlaces = newWordLimit(text.aste, words);
  if (places.length > maxPlaces) errors.push(`${places.length} new words (${places.join(', ')}); a text of Aste ${text.aste} with ${words} words has at most ${maxPlaces}`);
  const before = texts.filter((t) => t.id < text.id).slice(1 - REST_EVERY);
  const hasNew = (t: TextEntry) =>
    t.newWords.some((w) => w.kind !== 'extra' || !isFamiliar(w.lemma.toLowerCase(), vocab.core));
  // The light entry (Aste 0) has one new word at most, so the rule starts after it.
  if (text.aste > 0 && places.length && before.length === REST_EVERY - 1 && before.every(hasNew)) {
    errors.push(`${before.map((t) => t.id).join(' and ')} have new words, so this text has none: one text in ${REST_EVERY} only repeats`);
  }

  // Plan entry: its new words are candidates, the text takes some of them
  const entry = plan.entries.find((e) => e.id === text.id);
  if (entry && text.id > REWRITTEN) {
    const listed = new Set([...entry.newWords, ...entry.borrowed, ...entry.colloquial].map((x) => x.toLowerCase()));
    if (entry.aste !== text.aste) errors.push(`plan says Aste ${entry.aste}`);
    if (entry.format !== text.format) errors.push(`plan says format ${entry.format}`);
    for (const l of planned) if (!listed.has(l) && levels.get(l) !== 'A1') errors.push(`new word "${l}" is not among the words of the plan entry: ${[...listed].join(', ')}`);
  }

  // Every other word is known, or an earlier text glossed it and the page lists it as still being learned
  const names = new Set([...Object.values(characters), ...Object.values(text.cast ?? {})].map((c) => c.name.toLowerCase()));
  const { learning, missing } = unknownWords(text, known, names, glossedBefore(text.id), kk);
  for (const t of missing) {
    const where = `(${t.l}${t.alt ? `, ${t.alt.join(', ')}` : ''}${levels.get(t.l ?? '') ? `, ${levels.get(t.l ?? '')}` : ''}${astes.get(t.l ?? '') ? `, Aste ${astes.get(t.l ?? '')}` : ''})`;
    const colloquial = konekeelOf(t, kk);
    if (colloquial) errors.push(`"${t.f}" is colloquial: gloss "${colloquial.lemma}" with kind colloquial`);
    else if (t.p === 'I') errors.push(`interjection "${t.f}" ${where} is not on the kõnekeel list: add it there or drop it`);
    else if (lemmasOf(t).some((l) => isFamiliar(l, vocab.core))) errors.push(`"${t.f}" ${where} is not known yet: gloss it with kind extra or use a known word`);
    else errors.push(`unknown word "${t.f}" ${where}: it would take a new-word place`);
  }
  const load = text.newWords.length + learning.length;
  const maxLoad = glossLimit(words);
  if (load > maxLoad) {
    errors.push(
      `${load} words to look up, at most ${maxLoad} (4 in 100 words): own ${text.newWords.map((w) => w.lemma).join(', ') || '-'}; ` +
        `still being learned ${learning.map((w) => `${w.lemma} (met in ${met.get(w.lemma) ?? 0})`).join(', ') || '-'}`,
    );
  }

  // Allikad
  if (text.format === 'explainer' && !text.sources?.length) errors.push('an explainer needs a non-empty Allikad block (sources)');
  for (const s of text.sources ?? []) {
    if (!/^https:\/\//.test(s.url)) errors.push(`source "${s.title}": url must start with https://`);
    if (!s.title?.trim() || !s.site?.trim()) errors.push(`source ${s.url}: needs a title and a site`);
  }

  // Speakers and voices
  const voiceOf = new Map<string, string>();
  for (const seg of text.segments) {
    const recurring = characters[seg.speaker];
    const local = text.cast?.[seg.speaker];
    if (recurring && local && recurring.voice !== local.voice) errors.push(`cast "${seg.speaker}" changes the voice of a recurring character`);
    const c = recurring ?? local;
    if (!c) {
      errors.push(`unknown speaker "${seg.speaker}"`);
      continue;
    }
    if (!VOICES.has(c.voice)) errors.push(`speaker "${seg.speaker}": unknown voice "${c.voice}"`);
    voiceOf.set(seg.speaker, c.voice);
  }
  const byVoice = new Map<string, string[]>();
  for (const [speaker, voice] of voiceOf) byVoice.set(voice, [...(byVoice.get(voice) ?? []), speaker]);
  for (const [voice, speakers] of byVoice) if (speakers.length > 1) errors.push(`speakers ${speakers.join(', ')} share the voice ${voice}`);

  // Questions
  if (text.questions.length < 2 || text.questions.length > 3) errors.push(`${text.questions.length} questions; 2-3 expected`);
  const storyText = text.segments.map((s) => s.text).join(' ');
  for (const q of text.questions) {
    const label = `question "${q.text.slice(0, 40)}"`;
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) errors.push(`${label}: answer out of range`);
    if (new Set(q.options).size !== q.options.length) errors.push(`${label}: duplicate options`);
    if (q.type === 'truefalse' && q.options.join('|') !== 'õige|vale') errors.push(`${label}: true/false options must be ["õige", "vale"]`);
    if (q.type === 'choice' && q.options.length !== 3) errors.push(`${label}: a choice question has exactly 3 options`);
    if (q.type !== 'choice' && q.type !== 'truefalse') errors.push(`${label}: unknown type "${q.type}"`);
    if (!q.explanation?.trim()) errors.push(`${label}: no explanation`);
    const run = sharedRun(q.text, storyText);
    if (run >= 5) warnings.push(`${label}: shares ${run} words in a row with the story; paraphrase it`);
  }

  // Review badge
  if (text.review && text.review.hash !== contentHash(text)) {
    warnings.push(`changed since the review of ${text.review.date}: the badge is off until the next review`);
  }
  return { errors, warnings };
}

const introducedIn = (): Map<string, string> => {
  const by = new Map<string, string>();
  for (const t of texts) for (const w of t.newWords) if (!by.has(w.lemma.toLowerCase())) by.set(w.lemma.toLowerCase(), t.id);
  return by;
};

/** Introduced words met in fewer than KNOWN_AFTER texts before `id`, the ones closest to known first. */
function learningBefore(id: string): { lemma: string; from: string; texts: number }[] {
  const met = metBefore(id, texts, kk);
  const known = knownLemmas(met, vocab.core);
  return [...introducedIn()]
    .filter(([l, from]) => from < id && !known.has(l))
    .map(([lemma, from]) => ({ lemma, from, texts: met.get(lemma) ?? 0 }))
    .sort((a, b) => b.texts - a.texts || a.from.localeCompare(b.from));
}

function report(): void {
  const rows = learningBefore('9999');
  const total = introducedIn().size;
  console.log(`Texts: ${texts.length}; words glossed: ${total}; met in ${KNOWN_AFTER} texts or more: ${total - rows.length}; still being learned: ${rows.length}`);
  for (const r of rows) console.log(`  ${r.lemma} (${r.from}): ${r.texts} text${r.texts === 1 ? '' : 's'}`);
}

const args = process.argv.slice(2);
if (args.includes('--report')) {
  report();
} else if (args[0] === '--learning' && args[1]) {
  for (const r of learningBefore(args[1])) console.log(`${r.lemma} (${r.from}): ${r.texts}`);
} else {
  const ids = args.length ? args : texts.map((t) => t.id);
  let failed = 0;
  for (const id of ids) {
    const text = texts.find((t) => t.id === id);
    if (!text) {
      console.log(`${id}: no content/texts/${id}.json`);
      failed++;
      continue;
    }
    const { errors, warnings } = checkText(text);
    if (errors.length) failed++;
    console.log(`${id} ${errors.length ? 'FAIL' : 'ok'} (${wordCount(text)} words, ${text.newWords.length} glossed)`);
    for (const e of errors) console.log(`  - ${e}`);
    for (const w of warnings) console.log(`  ~ ${w}`);
  }
  process.exit(failed ? 1 : 0);
}
