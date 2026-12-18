// Splits the etLex A2 and B1 lemmas into Aste steps by corpus frequency (DESIGN.md 4.1) and writes
// content/vocab/aste.json. Run after pnpm import:base and pnpm import:freq: pnpm aste
//
// - A2 → Aste 1-7, B1 → Aste 8-20, each level in steps of equal size.
// - Lemmas are compared in lower case. A lemma already on a lower level (a homonym such as "nagu",
//   A1 and A2) is known there and is left out of the higher level.
// - Lemmas missing from the frequency list go to the last step of their level (Aste 7 or 20).

import { readFileSync, writeFileSync } from 'node:fs';
import type { AsteFile, AsteStep, BaseFile, FrequencyFile } from '../src/lib/types';

const LEVELS = [
  { level: 'A2' as const, first: 1, steps: 7 },
  { level: 'B1' as const, first: 8, steps: 13 },
];

const base = JSON.parse(readFileSync('content/vocab/base.json', 'utf8')) as BaseFile;
const freq = JSON.parse(readFileSync('content/vocab/frequency.json', 'utf8')) as FrequencyFile;

const seen = new Set(base.lemmas.filter((l) => l.level === 'A1').map((l) => l.lemma.toLowerCase()));
const steps: AsteStep[] = [];
const report: string[] = [];

for (const { level, first, steps: count } of LEVELS) {
  const lemmas = [...new Set(base.lemmas.filter((l) => l.level === level).map((l) => l.lemma.toLowerCase()))];
  const own = lemmas.filter((l) => !seen.has(l));
  const dropped = lemmas.length - own.length;
  const byFreq = (a: string, b: string) => freq.counts[b]! - freq.counts[a]! || a.localeCompare(b, 'et');
  // The corpus list counts single words only. A multiword lemma ("välja nägema") would get the count of
  // its rarest word, which is far too high, so multiword lemmas are spread evenly over the steps of
  // their level instead, the ones whose words are more frequent first.
  const single = own.filter((l) => !/\s/.test(l));
  const multi = own.filter((l) => /\s/.test(l) && freq.counts[l]).sort(byFreq);
  const found = single.filter((l) => freq.counts[l]).sort(byFreq);
  const missing = own.filter((l) => !freq.counts[l]).sort((a, b) => a.localeCompare(b, 'et'));
  const size = Math.round(found.length / count);
  for (let i = 0; i < count; i++) {
    const words = i < count - 1 ? found.slice(i * size, (i + 1) * size) : found.slice(i * size);
    const phrases = multi.filter((_, j) => Math.floor((j * count) / multi.length) === i);
    const slice = [...words, ...phrases].sort(byFreq);
    if (i === count - 1) slice.push(...missing);
    steps.push({ aste: first + i, level, lemmas: slice });
  }
  for (const l of own) seen.add(l);
  report.push(
    `${level}: ${lemmas.length} distinct lemmas, ${dropped} already on a lower level, ${own.length} split into Aste ${first}-${first + count - 1}: ` +
      `${found.length} single words by frequency (about ${size} a step), ${multi.length} multiword lemmas spread evenly, ` +
      `${missing.length} not in the frequency list in Aste ${first + count - 1} (${missing.join(', ')})`,
  );
}

const out: AsteFile = {
  about:
    'Aste steps of DESIGN.md 4.1, built by scripts/aste.ts from content/vocab/base.json (etLex) and content/vocab/frequency.json (ühendkorpus 2021). Lemmas are lower case, most frequent first.',
  builtAt: new Date().toISOString().slice(0, 10),
  steps,
};
writeFileSync('content/vocab/aste.json', JSON.stringify(out, null, 1) + '\n');
for (const line of report) console.log(line);
for (const s of steps) console.log(`Aste ${s.aste} (${s.level}): ${s.lemmas.length} lemmas: ${s.lemmas.slice(0, 12).join(', ')} ...`);
