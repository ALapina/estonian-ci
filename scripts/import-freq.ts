// Imports the lemma frequencies of the Estonian National Corpus 2021 (Eesti keele ühendkorpus 2021)
// for every etLex lemma and every kõnekeel word into content/vocab/frequency.json (DESIGN.md 4.1, 11).
// Run: pnpm import:freq
//
// Source: Hein, Indrek 2022. Eesti keele ühendkorpuse 2021 lemmade ja sõnavormide sagedusloendid.
// Eesti Keele Instituut. DOI: 10.15155/3-00-0000-0000-0000-08D1FL. The file (17 MB, about 858 000
// lemmas) is downloaded once into .cache/enc21/; only the counts of our lemmas are committed.
//
// The list's lemmas keep upper and lower case apart and carry no part of speech, so counts are
// summed over case variants and homonyms share one count. A multiword etLex lemma ("nõus olema")
// gets the count of its rarest word.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createReadStream } from 'node:fs';
import type { BaseFile, KonekeelFile } from '../src/lib/types';

const URL_FRQ = 'https://arhiiv.eki.ee/tarkvara/enc21/21.lemmad.frq.txt';
const CACHE = '.cache/enc21/21.lemmad.frq.txt';

if (!existsSync(CACHE)) {
  console.log(`downloading ${URL_FRQ}`);
  const res = await fetch(URL_FRQ);
  if (!res.ok) throw new Error(`${URL_FRQ}: HTTP ${res.status}`);
  mkdirSync('.cache/enc21', { recursive: true });
  writeFileSync(CACHE, Buffer.from(await res.arrayBuffer()));
}

const base = JSON.parse(readFileSync('content/vocab/base.json', 'utf8')) as BaseFile;
const konekeel = existsSync('content/vocab/konekeel.json')
  ? (JSON.parse(readFileSync('content/vocab/konekeel.json', 'utf8')) as KonekeelFile)
  : { words: [] };

/** Lower-case words whose counts we need: single-word lemmas and the words of multiword ones. */
const wanted = new Set<string>();
const lemmas = new Set<string>();
for (const l of base.lemmas) lemmas.add(l.lemma.toLowerCase());
for (const w of konekeel.words) lemmas.add(w.lemma.toLowerCase());
for (const l of lemmas) for (const part of l.split(/\s+/)) wanted.add(part);

let corpusTokens = 0;
const counts = new Map<string, number>();
const lines = createInterface({ input: createReadStream(CACHE, 'utf8'), crlfDelay: Infinity });
for await (const line of lines) {
  if (line.startsWith('#')) {
    const m = /Korpuse maht (\d+)/.exec(line);
    if (m) corpusTokens = Number(m[1]);
    continue;
  }
  const [lemma, count] = line.split('\t');
  if (!lemma || !count) continue;
  const key = lemma.toLowerCase();
  if (wanted.has(key)) counts.set(key, (counts.get(key) ?? 0) + Number(count));
}
if (!corpusTokens) throw new Error(`${CACHE}: no "Korpuse maht" header; has the format changed?`);

const out: Record<string, number> = {};
let missing = 0;
for (const l of [...lemmas].sort((a, b) => a.localeCompare(b, 'et'))) {
  const parts = l.split(/\s+/);
  const values = parts.map((p) => counts.get(p) ?? 0);
  const n = Math.min(...values);
  if (n > 0) out[l] = n;
  else missing++;
}

writeFileSync(
  'content/vocab/frequency.json',
  JSON.stringify(
    {
      source: 'Eesti keele ühendkorpuse 2021 lemmade ja sõnavormide sagedusloendid, Eesti Keele Instituut',
      citation:
        'Hein, Indrek 2022. Eesti keele ühendkorpuse 2021 lemmade ja sõnavormide sagedusloendid. Eesti Keele Instituut. DOI: 10.15155/3-00-0000-0000-0000-08D1FL',
      licence: 'CC BY (metashare.ut.ee licence field)',
      url: URL_FRQ,
      fetchedAt: new Date().toISOString().slice(0, 10),
      corpusTokens,
      note: 'Counts summed over case variants; a multiword lemma has the count of its rarest word. Lemmas not in the list are left out.',
      counts: out,
    },
    null,
    1,
  ) + '\n',
);
console.log(`content/vocab/frequency.json: ${Object.keys(out).length} lemmas with counts, ${missing} not in the list`);
