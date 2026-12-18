// Checks for texts (DESIGN.md 6.1).
//   pnpm check [id...]     blocking checks for the given texts (default: every text); exit 1 on failure
//   pnpm check --report    course report: how often each Aste's introduced words occur in that Aste
// Texts must be annotated first: uv run scripts/lemmatize.py --texts <id...>

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import type { AsteFile, BaseFile, Character, KonekeelFile, Plan, Series, TextEntry, Topic } from '../src/lib/types';
import { FORMATS } from '../src/lib/types';
import {
  asteIndex,
  contentHash,
  countOccurrences,
  curveFor,
  introductionOf,
  introductionOfPlan,
  isKnown,
  isWord,
  knownLemmas,
  konekeelIndex,
  konekeelOf,
  lemmasOf,
  lengthFor,
  levelIndex,
  MAX_BORROWED,
  MAX_COLLOQUIAL,
  storyTokens,
  UNKNOWN_SHARE,
  wordCount,
  type Introduction,
  type VocabData,
} from '../src/lib/words';

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

const VOICES = new Set(['albert', 'indrek', 'kalev', 'kylli', 'liivika', 'mari', 'meelis', 'peeter', 'tambet', 'vesta']);

const vocab: VocabData = {
  base: read<BaseFile>('content/vocab/base.json'),
  aste: read<AsteFile>('content/vocab/aste.json'),
  konekeel: read<KonekeelFile>('content/vocab/konekeel.json'),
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

/** Introductions of every written text, and of every planned text that is not written yet. */
const introductions: Introduction[] = [
  ...texts.map(introductionOf),
  ...plan.entries.filter((e) => !texts.some((t) => t.id === e.id)).map(introductionOfPlan),
];

const sameSet = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|');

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
  if (!Number.isInteger(text.aste) || text.aste < 1 || text.aste > 20) errors.push(`aste ${text.aste} is not 1-20`);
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

  // Length within the curve for its Aste and format
  const words = wordCount(text);
  const [min, max] = lengthFor(text.aste, text.format);
  if (words < min || words > max) errors.push(`story has ${words} words; a ${text.format} of Aste ${text.aste} has ${min}-${max}`);

  // Glossary lines
  const glossed = new Map(text.newWords.map((w) => [w.lemma.toLowerCase(), w]));
  for (const w of text.newWords) {
    if (!w.ru?.trim() || !w.en?.trim()) errors.push(`glossed word "${w.lemma}" needs both a Russian and an English translation`);
    if (!w.form?.trim()) errors.push(`glossed word "${w.lemma}" has no form`);
  }
  if (glossed.size !== text.newWords.length) errors.push('a lemma is glossed twice');

  // Planned words: new (own Aste), borrowed (later Aste), colloquial (kõnekeel list)
  const own = introductionOf(text);
  const [nMin, nMax] = curveFor(text.aste).newWords;
  const planned = own.newWords.length + own.borrowed.length;
  if (planned < nMin || planned > nMax) {
    errors.push(`${own.newWords.length} new + ${own.borrowed.length} borrowed words; Aste ${text.aste} plans ${nMin}-${nMax}`);
  }
  for (const l of own.newWords) {
    const a = astes.get(l);
    if (a !== text.aste) errors.push(`new word "${l}" is ${a ? `in Aste ${a}` : levels.get(l) === 'A1' ? 'A1, already known' : 'not in any Aste'}, not Aste ${text.aste}`);
  }
  if (own.borrowed.length > MAX_BORROWED) errors.push(`${own.borrowed.length} borrowed words; at most ${MAX_BORROWED}`);
  // A borrowed word comes from a later Aste, or from beyond B1: a topic word etLex does not list ("päkapikk").
  for (const l of own.borrowed) {
    const a = astes.get(l);
    if (levels.get(l) === 'A1') errors.push(`borrowed word "${l}" is A1, already known`);
    else if (a && a <= text.aste) errors.push(`borrowed word "${l}" is in Aste ${a}; borrow only from a later Aste than ${text.aste}`);
  }
  if (own.colloquial.length > MAX_COLLOQUIAL) errors.push(`${own.colloquial.length} colloquial words; at most ${MAX_COLLOQUIAL}`);
  for (const l of own.colloquial) if (!kk.has(l)) errors.push(`colloquial word "${l}" is not on the kõnekeel list (content/vocab/konekeel.json)`);
  for (const l of [...own.newWords, ...own.borrowed, ...own.colloquial]) {
    const n = countOccurrences(l, story, kk);
    if (n < 2) errors.push(`planned word "${l}" occurs ${n} time${n === 1 ? '' : 's'} in the story; at least 2`);
  }

  // Already introduced elsewhere: not an error, but the word list wastes a place
  const known = knownLemmas(text.id, text.aste, vocab, introductions);
  for (const l of [...own.newWords, ...own.borrowed, ...own.colloquial]) {
    if (known.has(l)) warnings.push(`"${l}" is already known here (introduced earlier); its place could go to another word`);
  }

  // Plan entry
  const entry = plan.entries.find((e) => e.id === text.id);
  if (entry) {
    const lower = (xs: string[]) => xs.map((x) => x.toLowerCase());
    if (entry.aste !== text.aste) errors.push(`plan says Aste ${entry.aste}`);
    if (entry.format !== text.format) errors.push(`plan says format ${entry.format}`);
    if (!sameSet(lower(entry.newWords), own.newWords)) errors.push(`new words differ from the plan: plan ${entry.newWords.join(', ')}; text ${own.newWords.join(', ')}`);
    if (!sameSet(lower(entry.borrowed), own.borrowed)) errors.push(`borrowed words differ from the plan: plan ${entry.borrowed.join(', ') || '-'}; text ${own.borrowed.join(', ') || '-'}`);
    if (!sameSet(lower(entry.colloquial), own.colloquial)) errors.push(`colloquial words differ from the plan: plan ${entry.colloquial.join(', ') || '-'}; text ${own.colloquial.join(', ') || '-'}`);
    for (const l of entry.repeat) if (countOccurrences(l, story, kk) === 0) errors.push(`word to repeat "${l}" does not occur in the story`);
  }

  // Unplanned unknown words (at most 2% of the story's tokens, each glossed as extra)
  for (const l of [...own.newWords, ...own.borrowed, ...own.colloquial]) known.add(l);
  for (const c of [...Object.values(characters), ...Object.values(text.cast ?? {})]) known.add(c.name.toLowerCase());
  const unknown = story.filter((t) => isWord(t) && !isKnown(t, known));
  const limit = Math.floor(words * UNKNOWN_SHARE);
  const extras = new Set(text.newWords.filter((w) => w.kind === 'extra').map((w) => w.lemma.toLowerCase()));
  const listed = (t: (typeof story)[number]) => [...lemmasOf(t), t.f.toLowerCase()].some((l) => glossed.has(l));
  for (const t of unknown) {
    const colloquial = konekeelOf(t, kk);
    if (colloquial) {
      if (!own.colloquial.includes(colloquial.lemma)) errors.push(`"${t.f}" is colloquial: gloss "${colloquial.lemma}" with kind colloquial`);
      continue;
    }
    if (t.p === 'I') errors.push(`interjection "${t.f}" (${t.l}) is not on the kõnekeel list: add it there or drop it`);
    if (!listed(t)) errors.push(`unknown word "${t.f}" (${t.l}${t.alt ? `, ${t.alt.join(', ')}` : ''}${astes.get(t.l ?? '') ? `, Aste ${astes.get(t.l ?? '')}` : ''}) has no glossary line`);
  }
  const unplanned = unknown.filter((t) => !konekeelOf(t, kk));
  if (unplanned.length > limit) {
    errors.push(
      `${unplanned.length} unplanned unknown tokens, limit ${limit} (2% of ${words}): ` +
        [...new Set(unplanned.map((t) => `${t.f} (${t.l})`))].join(', '),
    );
  }
  for (const l of extras) {
    if (!unknown.some((t) => [...lemmasOf(t), t.f.toLowerCase()].includes(l)) && countOccurrences(l, story, kk) > 0) {
      warnings.push(`"${l}" is glossed as extra but counts as known here`);
    }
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

function report(): void {
  console.log(`Texts: ${texts.length}`);
  for (const step of vocab.aste.steps) {
    const inAste = texts.filter((t) => t.aste === step.aste);
    if (inAste.length === 0) continue;
    const introduced = new Map<string, string>();
    for (const t of inAste) for (const w of introductionOf(t).newWords) if (!introduced.has(w)) introduced.set(w, t.id);
    const rows = [...introduced].map(([lemma, id]) => {
      const counts = inAste.map((t) => countOccurrences(lemma, storyTokens(t), kk));
      return { lemma, id, total: counts.reduce((a, b) => a + b, 0), texts: counts.filter((n) => n > 0).length };
    });
    const short = rows.filter((r) => r.total < 6 || r.texts < 3);
    console.log(
      `\nAste ${step.aste}: ${inAste.length} texts, ${introduced.size} of ${step.lemmas.length} lemmas introduced; ` +
        `below the target of 6 times in 3 texts: ${short.length}`,
    );
    for (const r of short.sort((a, b) => a.total - b.total)) console.log(`  ${r.lemma} (${r.id}): ${r.total} times in ${r.texts} texts`);
  }
}

const args = process.argv.slice(2);
if (args.includes('--report')) {
  report();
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
    console.log(`${id} ${errors.length ? 'FAIL' : 'ok'} (${wordCount(text)} words)`);
    for (const e of errors) console.log(`  - ${e}`);
    for (const w of warnings) console.log(`  ~ ${w}`);
  }
  process.exit(failed ? 1 : 0);
}
