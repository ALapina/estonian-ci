// After a batch (docs/batch.md step 7). Run: pnpm sync
// - sets `audio` on every text whose MP3 and timings exist in public/audio/<id>/, and drops it when they do not;
// - rebuilds content/vocab/lexicon.json from the glossaries of all texts: every glossed lemma with its
//   translations, kind and the first text (lowest id) that glosses it.
//
//   pnpm sync --reviewed <YYYY-MM-DD> <id...>   marks texts as reviewed by a human on that date
//                                               (DESIGN.md 6.4): stores the date and the content hash.

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import type { LexiconEntry, TextEntry } from '../src/lib/types';
import { contentHash } from '../src/lib/words';

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
const write = (path: string, data: unknown) => writeFileSync(path, JSON.stringify(data, null, 2) + '\n');

const files = readdirSync('content/texts').filter((f) => /^\d{4}\.json$/.test(f)).sort();
const args = process.argv.slice(2);

if (args[0] === '--reviewed') {
  const [date, ...ids] = args.slice(1);
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || ids.length === 0) {
    console.log('Usage: pnpm sync --reviewed <YYYY-MM-DD> <id...>');
    process.exit(1);
  }
  for (const id of ids) {
    const path = `content/texts/${id}.json`;
    const text = read<TextEntry>(path);
    text.review = { date, hash: contentHash(text) };
    write(path, text);
    console.log(`${id}: reviewed ${date}`);
  }
  process.exit(0);
}

let withAudio = 0;
const lexicon: Record<string, LexiconEntry> = {};
for (const f of files) {
  const path = `content/texts/${f}`;
  const text = read<TextEntry>(path);
  const dir = `audio/${text.id}`;
  if (existsSync(`public/${dir}/story.mp3`) && existsSync(`public/${dir}/timings.json`)) {
    const version = createHash('sha256')
      .update(readFileSync(`public/${dir}/story.mp3`))
      .update(readFileSync(`public/${dir}/timings.json`))
      .digest('hex')
      .slice(0, 10);
    const audio = { story: `${dir}/story.mp3`, timings: `${dir}/timings.json`, version };
    if (JSON.stringify(text.audio) !== JSON.stringify(audio)) {
      text.audio = audio;
      write(path, text);
    }
    withAudio++;
  } else if (text.audio) {
    delete text.audio;
    write(path, text);
  }
  for (const w of text.newWords) {
    const key = w.lemma.toLowerCase();
    lexicon[key] ??= { ru: w.ru, en: w.en, kind: w.kind, introducedIn: text.id };
  }
}

const sorted = Object.fromEntries(Object.entries(lexicon).sort(([a], [b]) => a.localeCompare(b, 'et')));
write('content/vocab/lexicon.json', sorted);
console.log(`texts: ${files.length}, with audio: ${withAudio}; lexicon: ${Object.keys(sorted).length} lemmas`);
