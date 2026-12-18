// Sentences of the voice samples page (DESIGN.md 3.4): one short line in simple A1 Estonian per
// character. The author may change any of them.

import type { Character } from '../../src/lib/types.ts';

const SENTENCES: Record<string, string> = {
  narrator: 'Täna on esmaspäev. Ilm on ilus ja päike paistab.',
  liis: 'Tere! Mina olen Liis. Ma olen kunstiõpetaja.',
  tanel: 'Tere! Mina olen Tanel. Ma töötan sadamas.',
  vika: 'Tere! Mina olen Vika. Ma õpin eesti keelt.',
  kadri: 'Tere! Mina olen Kadri. Ma elan Tallinnas.',
  helgi: 'Tere! Mina olen Helgi. Mul on hall kass.',
};

/** The sample sentence of a character; `fallback` is true for a character added after this list. */
export function sampleSentence(id: string, character: Character): { sentence: string; fallback: boolean } {
  const sentence = SENTENCES[id];
  if (sentence) return { sentence, fallback: false };
  return { sentence: `Tere! Mina olen ${character.name}.`, fallback: true };
}

/** One entry of public/audio/voices/index.json. */
export interface VoiceSample {
  /** Character id, a key of content/characters.json. */
  id: string;
  name: string;
  voice: string;
  sentence: string;
  /** Path of the MP3 under public/, e.g. "audio/voices/liis.mp3". */
  file: string;
}
