// Build-time data for the Progress page (DESIGN.md 7.2): for every text, how often each etLex lemma occurs
// in its story. The page carries it as JSON; src/lib/progress.ts turns it and the reader's log into the bars.
//
// A token counts toward one lemma: its first analysis that etLex lists (Vabamorf's preferred reading);
// a compound that etLex lacks counts toward each listed part ("lennujaam": "lend" and "jaam"), and a part
// may be the stem of a plural-only lemma ("jõulu" for "jõulud"). A multiword lemma ("nõus olema") counts
// where all its words occur close together (words.ts `countOccurrences`). Names, numbers and punctuation
// are left out, as in the make-up of a text.

import baseJson from '../../content/vocab/base.json';
import { allTexts } from './content';
import type { ProgressData } from './progress';
import { CEFR_LEVELS } from './progress';
import type { BaseFile, Level } from './types';
import { countOccurrences, isWord, lemmasOf, levelIndex, storyTokens } from './words';

export function progressData(): ProgressData {
  const levels = levelIndex(baseJson as unknown as BaseFile);
  const totals = Object.fromEntries(CEFR_LEVELS.map((l) => [l, 0])) as Record<Level, number>;
  for (const l of levels.values()) totals[l]++;
  const multiword = [...levels.keys()].filter((l) => l.includes(' '));

  const index = new Map<string, number>();
  const levelChars: string[] = [];
  const idOf = (lemma: string) => {
    let i = index.get(lemma);
    if (i === undefined) {
      i = levelChars.length;
      index.set(lemma, i);
      levelChars.push(String(CEFR_LEVELS.indexOf(levels.get(lemma)!)));
    }
    return i;
  };
  const listed = (x: string): string | undefined => (levels.has(x) ? x : levels.has(`${x}d`) ? `${x}d` : undefined);

  const texts: ProgressData['texts'] = {};
  for (const text of allTexts()) {
    const tokens = storyTokens(text);
    const counts = new Map<string, number>();
    const add = (lemma: string, n = 1) => counts.set(lemma, (counts.get(lemma) ?? 0) + n);
    for (const t of tokens) {
      if (!isWord(t)) continue;
      const lemma = lemmasOf(t).find((l) => levels.has(l));
      if (lemma) add(lemma);
      else for (const part of t.parts ?? []) {
        const p = listed(part.toLowerCase());
        if (p) add(p);
      }
    }
    for (const lemma of multiword) {
      const n = countOccurrences(lemma, tokens.filter(isWord));
      if (n > 0) add(lemma, n);
    }
    const flat: number[] = [];
    for (const [lemma, n] of [...counts].sort(([a], [b]) => a.localeCompare(b))) flat.push(idOf(lemma), n);
    texts[text.id] = { title: text.title, counts: flat };
  }
  return { totals, levels: levelChars.join(''), texts };
}
