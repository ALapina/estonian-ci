// Planning help for a batch (docs/batch.md step 2): the word pool of an Aste.
//   pnpm words <aste>          every lemma of the Aste: corpus count, the text that introduced it, how
//                               often the texts of that Aste use it so far
//   pnpm words <aste> --free   only lemmas no text or plan entry has introduced yet
//   pnpm words --find <lemma>  the Aste, etLex level and kõnekeel entry of a lemma

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import type { AsteFile, BaseFile, FrequencyFile, KonekeelFile, Plan, TextEntry } from '../src/lib/types';
import { asteIndex, countOccurrences, konekeelIndex, levelIndex, storyTokens } from '../src/lib/words';

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
const aste = read<AsteFile>('content/vocab/aste.json');
const base = read<BaseFile>('content/vocab/base.json');
const freq = read<FrequencyFile>('content/vocab/frequency.json');
const kk = konekeelIndex(read<KonekeelFile>('content/vocab/konekeel.json'));
const plan: Plan = existsSync('content/plan.json') ? read<Plan>('content/plan.json') : { about: '', entries: [] };
const texts = readdirSync('content/texts')
  .filter((f) => /^\d{4}\.json$/.test(f))
  .sort()
  .map((f) => read<TextEntry>(`content/texts/${f}`));

const args = process.argv.slice(2);
if (args[0] === '--find') {
  const levels = levelIndex(base);
  const astes = asteIndex(aste);
  for (const lemma of args.slice(1).map((x) => x.toLowerCase())) {
    const k = kk.get(lemma);
    console.log(
      `${lemma}: etLex ${levels.get(lemma) ?? '-'}, Aste ${astes.get(lemma) ?? '-'}, corpus ${freq.counts[lemma] ?? 0}` +
        (k ? `, kõnekeel "${k.lemma}" (${k.ru} / ${k.en})` : ''),
    );
  }
  process.exit(0);
}

const n = Number(args[0]);
const step = aste.steps.find((s) => s.aste === n);
if (!step) {
  console.log('Usage: pnpm words <aste> [--free] | pnpm words --find <lemma...>');
  process.exit(1);
}
const free = args.includes('--free');
const introducedBy = new Map<string, string>();
for (const t of texts) for (const w of t.newWords) if (w.kind === 'new' || w.kind === 'borrowed') introducedBy.set(w.lemma.toLowerCase(), t.id);
for (const e of plan.entries) for (const l of [...e.newWords, ...e.borrowed]) if (!introducedBy.has(l)) introducedBy.set(l.toLowerCase(), `${e.id} (plan)`);
const inAste = texts.filter((t) => t.aste === n);

let shown = 0;
for (const [i, lemma] of step.lemmas.entries()) {
  const by = introducedBy.get(lemma);
  if (free && by) continue;
  const uses = inAste.reduce((sum, t) => sum + countOccurrences(lemma, storyTokens(t), kk), 0);
  console.log(`${String(i + 1).padStart(3)}. ${lemma.padEnd(22)} ${String(freq.counts[lemma] ?? 0).padStart(9)}  ${by ? `introduced in ${by}, ` : ''}${uses ? `used ${uses}×` : ''}`);
  shown++;
}
console.log(`Aste ${n} (${step.level}): ${step.lemmas.length} lemmas, ${step.lemmas.filter((l) => introducedBy.has(l)).length} introduced; ${shown} shown`);
