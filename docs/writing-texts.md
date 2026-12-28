# Writing a text

You write one text from one entry of `content/plan.json`. The reader must be able to read the text without stopping: the author found the first texts too hard and lost the wish to read (28.12). So a text brings two or three new words, or none, and everything else is known or still being learned. When a sentence is good but needs one more word, change the sentence. Model texts: 0014, 0023, 0026, 0029. A number in brackets after a rule names the text where it was learned; since the rewriting of 28.12 that text may no longer contain the example. Background: DESIGN.md sections 3 (content), 4 (difficulty), 5 (the text page) and 6 (quality).

## Inputs

- The plan entry: `id`, `aste`, `format`, `topics`, `series`, `newWords`, `borrowed`, `colloquial`, `repeat`, `characters`, `idea`. Its new words are **candidates**: take the two or three that the story needs most, and leave the rest. Simplify the idea in the same way: keep its plot and its joke, drop the details that need more words. The file is `content/texts/<id>.json`, shaped as `TextEntry` in `src/lib/types.ts`.
- A series episode: read `series/<id>.md` first, and the episodes before yours in `content/texts/`.
- An explainer: read two to four reliable sources before writing (Estonian Wikipedia, ERR, EKI, museum sites, Visit Estonia). Every factual statement must be supported by one of them. That covers the small words too: *tihti*, *vähemalt*, *kõik* or a clock time needs a source as much as a date does. Mind the date of the source: an article that announces a rule does not prove that the rule came into force, and what a town or an organiser does this year needs this year's page (0019: a planned ban on lead, and the Tallinn fireworks that came back in 2026). A year in a chronicle is the year of the event, not of the book, and a building named in a list of sights may be a ruin: read the passage itself (0028). A number that changes stands with its year, and advice on safety keeps every condition of its source: *räägi karuga* without *vaikselt* is dangerous (0031), and a warning is not cut to save words. If no such source is found, drop the statement. When a text is shortened, read the source list again and drop every source that no longer supports a sentence; look also for the sentence that lost its source.
- `content/characters.json`: recurring characters and their voices.

## Known words

DESIGN.md 4.3. Three kinds of words are allowed without a new-word place:
- **known**: the core (`content/vocab/core.json`, `core`) and every word the reader has met in at least 4 earlier texts; also names, numbers and compounds of known words (`laua` + `lamp`);
- **still being learned**: words an earlier text glossed. The page lists them by itself, so they get no gloss line. `pnpm check --learning <id>` prints them, the ones closest to known first: use these first;
- **familiar** (`core.json`, `familiar`: *naaber*, *lõpuks*, *otsustama*): gloss such a word with kind `extra` the first time any text uses it.

Every other word takes a new-word place, also an A1 word outside the core (*kass*, *leib*) and a word of a lower Aste that no text has introduced yet. The Aste of a word says nothing about whether the reader knows it. `pnpm words --find <lemma>` says what a word is and how many texts use it; `pnpm check <id>` lists every word that breaks the rule, so run it early and often.

Words that writers reach for and that are new until a text introduces them: *varem, kiirem, umbes* (introduced in 0025), *vaikselt, kaugel, hääl, toit, jõudma, tihti, tunne, kartma, vahel, ilm, hind, magama, juhtuma, samuti, eriti*. Say it with core words: *kell pool kuus* for *varem*, *Tal on hea olla* for *hea tunne*, *süüa* for *toit*.

Vabamorf sometimes picks the wrong reading, and the check then reports a known word as unknown. Rephrase rather than gloss. Seen so far: *üle jää* read as the verb *jääma*; *arvutist* read as *arvutis*; the partitive *jõule* read as *jõud* (write *jõulusid*); *tasud* (you pay) read as the noun *tasu*; a sentence-initial *Päkapikke* read as a name; *kõrgel* is its own adverb lemma (B1), not a form of *kõrge*; *Helgil*/*Helgile* read as the noun *helk*; the name *Miisu* read as the noun *miisu*; *Tere hommikust* gives *hommikune*; *telefonist* read as "telephonist"; the imperatives *Proovi* and *Lisa* read as the nouns *proov* and *lisa*; a sentence-initial *Kapi* read as a name; *hiljaks* and *pooleks* are lemmas outside etLex. *Lael* (on the ceiling) read as *laad*; a capitalised common noun or adjective at the start of a sentence or line (*Kook…*, *Maitsev?*, *Vene keeles*) may be read as a name. *pitsat* (partitive of *pitsa*) reads as *pitsat* "seal"; *kaarte* (partitive plural of *kaart*) reads as *kaar*; *maas* reads as its own B1 lemma; *lühem* is not linked to *lühike*; *kohta* reads as the postposition. Comparatives and superlatives count as their positive (*soojem* is known when *soe* is), and *näiteks* is its own lemma. *öösel* is its own lemma (Aste 3) and *vana-aasta* is unknown (write *aasta viimane õhtu*); the forms *toon* and *too* of *tooma* and *kõigest* are not linked to their verbs and pronoun. *kaasas* is its own lemma (Aste 3; *kaasa* is known), and *Vikat* (partitive of *Vika*) reads as the noun *vikat*. *lage* (partitive of *lagi*) reads as the adjective *lage* "bare" (use *lagi* or *lae*); *kätte* is its own B1 lemma (Aste 10). *joon* (I drink) reads as the noun "line", *toon* as "tone", *arvutist* as *arvutis*, *Muhust* as *muhk*, *karust* as *karus*; *valmis on* may read as *valmima* (write *telefon on valmis*); *kätte* and *valmis* at the end of a short sentence deserve a look. *kuuluvad* reads as the adjective *kuuluv*, *Tere õhtust* gives *õhtune* (write *Tere!*), and *aru* of *aru saama* is unknown.

## The story

- Length and grammar follow the curve (DESIGN.md 4.2): 120-180 words at every Aste and in every format, until the author says it feels easy. Short sentences, one thought each. The grammar column of the curve is a ceiling, not a task: a text of Aste 2 may stay in the present tense, and the series Vana kiri does; the past then belongs to what characters remember.
- New words, all kinds together: at most 2 in a text of up to 150 words, 3 in 151-200 words. Colloquial and unplanned words count too; only familiar words do not. When the two texts before yours both have new words, yours has none: `pnpm check` says so. A text without new words is not a weaker text: it brings back words from the last texts.
- Each new word appears at least 3 times (a colloquial one twice), the first time in a sentence whose situation shows its meaning. Use it naturally, in different forms.
- All words to look up, new ones and those still being learned, stay within 4 in 100 words. When the check complains, drop a word that is still far from known rather than one that is close.
- Words to repeat. `repeat` lists the entry's wishes: use the lemmas that some text has already introduced, and skip the others. A lemma from `repeat` that no text has introduced costs a new-word place.
- Colloquial words only from `content/vocab/konekeel.json`, glossed with kind `colloquial`; each takes a new-word place, so rarely more than one. An interjection that is not on the list is not allowed: add it to the list first (with Russian and English) or drop it. The check misses some, such as *Mm* (0033).
- Estonian quality. Write natural Estonian, not a translation: no calques from English or Russian. Short sentences at low Aste. Use Estonian quotes „…“. Watch for a form with two meanings that both fit the scene: *küsib teed* in a café is "asks for tea", not "asks the way" (write *küsib, kus hotell on*). Questions too: *Miks löövad inimesed ennast vihaga?* reads as "with anger", *Kui palju maksab Kadri?* as "what does Kadri cost". *Sinnapoole* is one word. *Väike võit* is a minor victory, not a narrow one; people who finish a course *jõuavad lõpuni*, not *lõppu*; *selle hooaja* is "this season's" (0025). *Otsustasid, et teade on lühike* states a fact; a decision is *otsustasid kirjutada lühikese teate* (0029). *Kaamera on must* gives its colour, not a fault (0030). *Pani kirja selle kõrvale* first reads as *kirja panema* "to write down" (0032), *või ja sidruniga* as "or and" (0033), *uusi linnu* as birds (0034).
- Found when the first 34 texts were simplified (28.12). *Otsima* asks *kust*: *otsib köögist ja toast*, *otsisid sealt abi*, never *köögis*. Half of several things is *pooled asjad*, not *pool asju*. A road goes *üle mere*, a person wades *läbi mere*. *Sai ülikooli* means "got into university", *käivad pool tundi* does not mean "walk for half an hour", *on halb* is said of nausea, *teeb pilti* alone is "takes a photo". *Tulevikuplaanid* is one word. *Kuus* next to a clock time reads as "six". A person who says *teie* keeps to it in the imperative (*Oodake*). A word that comes back in another meaning (*kaart*: map, then card) needs another word.
- Segments. One segment is one sentence of narration (speaker `narrator`) or one line of a character (speaker = the character id). In a story, a spoken line is its own segment and the attribution is a narrator segment: `„Tere!“` (liis) + `ütleb Liis.` (narrator). In a dialogue there is no narrator: every paragraph is one speaker's turn, and the page shows the speaker's name before it. `para` numbers paragraphs from 0; a new speaker starts a new paragraph.
- Voices. Recurring characters keep their voices from `content/characters.json`. A side character goes in `cast` with a name and a voice that no other speaker of the text uses. Voices: men albert, indrek, meelis, tambet (peeter is the narrator, kalev is Tanel); women kylli, mari (liivika is Liis, vesta is Vika).
- A series stays consistent with `series/<id>.md` and earlier episodes.
- A reader never meets an uncorrected error (DESIGN.md 3.4). Vika is learning Estonian, but every line she says is correct standard Estonian, because readers may memorise what they read. She sounds like a learner through simple words, short sentences, hesitation or asking for a word, never through wrong case, agreement, verb forms, word order or a calque. When a new word is hard for her, she describes the meaning in simple words and another character gives the word. A mix-up is a rare exception, allowed only when the scene depends on it and every condition of DESIGN.md 3.4 holds: two real words, never grammar; a mistake a Russian-speaking reader could make; the correct word known from an earlier text, never a new word of this one; heard wrong once, right at least three times and last; corrected at once with a hint; and the correct word returns in a later episode (*kokk* → *kook* in 0009). Questions, explanations and glossary forms quote the correct form, or name the wrong one as wrong. The same holds for any other character who is learning Estonian. The AI review checks every such line.
- Neutrality: no real politicians or parties by name, no opinions on current politics. Offices may be named.

## Glossary

`newWords` has one line for every word that no earlier text has glossed and that is not known: the new words and the familiar ones. It is empty in a text that only repeats. No line for a word that an earlier text glossed: the check refuses it, because the page lists it under "Still learning".
- `form`: as it first appears in the story; `lemma`: lower case, as `pnpm words --find` or the check shows it (verbs in -ma);
- `ru` and `en`: our translations for the meaning in this text, short (one to three words), the Russian in the form a Russian speaker expects (a verb in the infinitive, a noun in the nominative);
- `kind`: `new`, `borrowed`, `colloquial` or `extra`.

## Questions

Two or three questions in Estonian, at the level of the text:
- `choice`: exactly three options, one correct, the others plausible for someone who skimmed. Vary the place of the correct one: the page shows the options in the order of the file;
- `truefalse`: options exactly `["õige", "vale"]`.

Questions paraphrase the text rather than quote it: the answer must not be findable by matching words (the check warns when a question shares five or more words in a row with the story). Every question has exactly one defensible answer; in an explainer a wrong option must be wrong by the sources too, not only by the text (0034). The questions and explanations are reviewed like the story: the check does not look at their words, so keep them to words of the story and known words too, and an explanation gives no reason that the story does not give. The `explanation` says in one or two simple Estonian sentences why the answer is right.

The options of one question share one grammatical form, and it is the form the answer needs (*Vee. / Kohvi. / Leiva.* after *unustasime*). When a thing moves during the story, the question names the moment: *Kus on kiri, kui Kadri selle leiab?*

## Allikad

`sources`: required for explainers; optional for stories with real details (the Colosseum, a custom). Each entry has the `title` as the source titles itself, the `url` (https) and the `site` ("Vikipeedia", "ERR"). Only sources you actually read and that support the text. A text without sources still has `"sources": []`: the check passes without the field, but the build fails.

## Other fields

- `title`: short, Estonian, at the text's level.
- `topics`: ids from `content/topics.json`; `series`: `{ "id", "episode" }` for an episode.
- `published`: today's date, ISO.
- `review` and `audio` are set by scripts, never by hand.

## Done

Run `uv run scripts/lemmatize.py --texts <id>`, then `pnpm check <id>`. The text is done when the check prints `<id> ok`; read the `~` warnings too and fix what they point at.
