# estonian-ci: design

Working title; the app's name is open (section 13). This document records the decisions made with the author on 16-17.12.2026. Two kinds of readers use it: the author and the AI agents that write the texts and the code. When a decision changes, edit this file and add a row to the decision log in section 14.

Status markers. An inference or an unverified fact is marked "(not verified)" and listed in section 13. Section 14 says who made each decision: the author, or the agent for engineering choices that need no confirmation.

## 1. Goal and method

Build the author's Estonian through comprehensible input, in the spirit of Dreaming Spanish: a library of short graded Estonian texts on many topics, read for meaning, with audio as a support (off the site since 28.12 while it is being remade, section 8).

- The author's level is A1-A2 with some B1. The first 34 texts assumed all A1 words and were too hard: she looked up words all the time and lost the wish to read every day (28.12). Since then a text has two or three new words, only the words she has really read often count as known from the start (section 4.3), and the first texts are a light entry.
- There is no deadline. The aim is to start and keep reading. Progress is measured by the amount of reading (section 7). A soft daily goal in words, which each reader sets or turns off, helps keep the habit; a missed day costs nothing (section 7.5).
- The text comes first; the audio is a support. The synthesised audio is not good enough for listening-first study. Listening-first and video wait until real voices are available (BACKLOG).
- The predecessor is `estonian-constitution-ci` (Põhiseadus lugudes), which prepared the author for the citizenship exam on 12.12.2026 with about 30 000 words of stories in 105 texts. Its pipeline (lemmatiser, checks, TTS, player, browser state) carries over; everything about the law and the exam does not.

## 2. Audience and languages

Audience: the author first, then her husband and friends. The site is public, free and non-commercial. Monetization is a later idea (BACKLOG) and shapes two choices now: accounts later (section 9.6) and the licences (section 11).

Languages:
- texts, comprehension questions, explanations and source blocks are in Estonian;
- the interface is in English, Russian or Estonian, chosen by a switch; English is the default;
- word translations follow the interface: Russian with the Russian UI, English with the English UI, both with the Estonian UI. So every glossed word carries both a Russian and an English translation;
- everything written for GitHub is in English: README, DESIGN, BACKLOG, CLAUDE.md, code, comments, commit messages. Talk to the author in Russian.

## 3. Content

### 3.1 Library and series

A hybrid, as on Dreaming Spanish: a library of standalone texts plus series. Inside a series the order is linear; the library itself has no fixed order. Every text carries its Aste (section 4), format, topics and series, and the reader filters by them.

### 3.2 Formats

| Format | What it is |
|---|---|
| story | a standalone story or an episode of a series, with characters |
| dialogue | everyday spoken Estonian: short lines, colloquial forms (section 4.4) |
| explainer | how something in Estonia works, its culture, history, legends, people; real facts with sources (section 6.3) |

The length is the same for every format (section 4.2).

Not now: simple news (ERR and others already cover it) and a podcast format (reading a podcast feels odd without good audio). Both are in BACKLOG.

### 3.3 Topics

The topics cover a wide range on purpose, so the vocabulary is varied and the author does not tire of one theme.

- Estonia: holidays and traditions, legends (Kalevipoeg, Vanapagan, Suur Tõll), food, nature and animals, sauna, well-known Estonians, sport, islands, towns.
- Travel: preparing for a trip and learning about a country in Estonian. The first series goes to Rome.
- A wide range proposed by the agent: work, health, home, shopping, money, transport, weather and seasons, hobbies (cooking, books, films, music), technology, family, pets, simple science, space, habits, fashion, town and country.
- Any topic on request: the author can order a text on her own topic at any time.

Each batch mixes Estonia with at least one other topic.

### 3.4 Characters and the first series

Series have a new cast; the Ivanov family of the predecessor may appear in cameos. The first series follows a Tallinn couple and their friend on a trip to Rome (author, 16.12):

| Character | Who |
|---|---|
| Liis | Estonian, 32, an art teacher |
| Tanel | Liis's husband, 34, works in the port |
| Vika | Liis's friend, a Russian-speaking Tallinn woman who is learning Estonian. Her rare mix-ups, always corrected on the page, let a text explain what a Russian-speaking reader finds hard |

A reader never meets an uncorrected error (author, 21.12). Readers learn from every line and may memorise a wrong form, so Vika, and any other character who is learning Estonian, speaks correct standard Estonian. She sounds like a learner through simple words, short sentences, hesitation or asking for a word, never through wrong grammar. Questions, explanations and the glossary quote the correct form, or name the wrong one as wrong.

A mix-up is a rare exception. It is allowed only when the scene depends on it and all of these hold (author, 22.12; *kokk* → *kook* in episode 6 is the model):

- it confuses two real words, never grammar;
- a Russian-speaking reader could make the same mistake;
- the correct word is already known: it appeared correctly in an earlier text and is not a new word of this one;
- the wrong use is heard once; the correct form appears at least three times in the text and comes last in the scene;
- another character corrects it at once and clearly, with a hint such as *pika o-ga*;
- the correct word returns in a later episode, without the mistake.

The reason: a mistake helps memory when the learner makes it, not when someone else does (Metcalfe & Xu 2018), and the risk of keeping the wrong form is small only when the correct one follows (Butler & Roediger 2008). No study tests a reader of such a scene, so the conditions are cautious.

About ten episodes: the decision to go, tickets and hotel, packing and January weather, the airport, the flight from Tallinn, food, the Colosseum and the Vatican, getting lost, coming home and telling the neighbours. The series is not tied to the date of the author's own trip.

Voices are the agent's choice in phase 0, following the rules of the predecessor: a recurring character keeps one voice, and no two speakers in one text share a voice.

Every series has a memory file `series/<id>.md`: its characters with their voices and facts, and what each episode told. A writer reads it before writing an episode; it is updated after every batch.

### 3.5 Neutrality

No real politicians or real parties by name and no opinions on current politics, as in the predecessor. Offices may be named. The Neurokõne terms forbid political purposes, and neutral texts stay clear of that.

## 4. Difficulty

### 4.1 Aste: steps of text difficulty

A lemma is the dictionary form of a word: *majas*, *majast* and *majja* are forms of the lemma *maja*; verbs take the *-ma* form (*läks* → *minema*). Word counts in this document are lemmas.

The A2 lemmas of EKI's etLex list (1057 on 18.11.2026) are sorted by frequency and split into steps of about 150 lemmas: **Aste 1-7**, B1 (2841 lemmas) continues the same way in steps of about 225 lemmas, **Aste 8-20**. The B1 figure is checked when the course reaches B1: part of the B1 list may hardly be needed for our topics.

Frequency source: EKI's lemma frequency list of the Estonian joint corpus 2021 (Eesti keele ühendkorpus 2021, about 945 million tokens, CC BY; on arhiiv.eki.ee and metashare.ut.ee). etLex itself carries no frequencies. The list's lemmas are not tagged for part of speech, so homonyms share one count. etLex lemmas missing from the list go to the last step of their level (Aste 7 for A2).

- **Aste 0** is the light entry: the first 18 texts, 100-130 words with one new word or none.
- The Aste of a text says how far its new words and its grammar may go. It does not say which words the reader knows: that is counted from the texts themselves (section 4.3).
- New words come from Aste k or an earlier one, or from the A1 words outside the core. Topic borrowing: a text may take 1-2 new words from a later Aste when its topic cannot do without them (*lennujaam* in the Rome series). Such a word is glossed and learned like any other.
- Two or three new words a text, and none in a third of the texts, is 1.5 to 2 a text on average (1.6 in 0019-0034), so an Aste of 145 words takes 70-95 texts. After the first 34 texts about 1100 words are left before B1 (913 of A2, 185 of A1): 550-730 texts, 26-35 weeks at 21 a week.
- A series lives inside one Aste or climbs slowly through them.

Aste is the difficulty of a **text**. It is not the reader's level, which is Tase (section 7.3).

### 4.2 Curve

| Aste | Story length (words) | New words per text | Grammar |
|---|---|---|---|
| 0 | 100-130 | 0-1 | present tense, one short main clause a sentence, now and then with *sest* or *kui*; a short simple past in a character's line |
| 1 | 120-180 | 2-3 | present tense; the simple past for facts and memories; short clauses with *sest, kui, et* |
| 2-3 | 120-180 | 2-3 | past tense, clauses with *et, kui, kes, mis* |
| 4-5 | 120-180 | 2-3 | impersonal *-takse/-ti*, *peab*, *võib*, conditional *-ks* |
| 6-7 | 120-180 | 2-3 | complex sentences, *-des*, *-mata* |
| B1 (8-20) | 120-180 | 2-3 | freer |

- **The limit counts every line of the glossary**, whatever its kind: new, borrowed, colloquial or unplanned. Up to 150 words: 2; 151-200 words: 3; longer: 4. The only lines that take no place are the familiar words of section 4.3.
- **Every third text has no new words at all.** It only repeats. The rule starts after the light entry.
- **Length stays at 120-180 words until the author says it feels easy** (author, 28.12). Only then do the texts grow, first to 200-250 words. The format does not change the length.
- One thing at a time: a text that brings a new kind of sentence, such as the first past tense, brings fewer new words.

Why so few: readers follow a text without help when they know about 98 of every 100 words, and the first 34 texts had 8 to 11 unknown words in every 100. A new word needs about 8-12 meetings, and with 7-9 new words a text most of them never came back: of the 101 words introduced in the first 14 texts, 29 did not appear again.

### 4.3 Known and unknown words

- **A word counts as known when the reader has met it in 4 different texts.** Until then the page lists it again under every text that uses it, in the block "Still learning". The Aste of a word does not make it known, and neither does the plan.
- **The core** (`content/vocab/core.json`, 497 words) is known from the first text: the A1 lemmas that at least 3 of the 105 texts of the predecessor use, plus A1 numbers, months, pronouns, international words (*restoran*) and close forms of core words (*väljas*). The other 197 A1 words, such as *kass* or *leib*, are new words like any other.
- **Familiar words** (the same file, 137 words): A2 and B1 words that at least 8 of those texts use, such as *naaber*. The author has read them often, so they take no new-word place; other readers may not know them, so they are glossed (kind `extra`) and listed until known.
- Everything else in a story is known, or listed on the page. An unknown word without a gloss line fails the check. Proper names and numbers do not count. A compound counts as known when all its parts are known.
- All words to look up together, new ones and those still being learned, stay within 4 in 100 words (never fewer than 4 lines allowed).
- A new or borrowed word appears in the story at least 3 times, a colloquial one twice, the first time in a sentence whose situation shows its meaning.
- Lemmas come from Vabamorf (EstNLTK), as in the predecessor.

### 4.4 Kõnekeel

Dialogues use colloquial words that etLex lacks or files higher: *tsau, okei, nojah, mhm, noh, äkki, eks, ju, vist, kuule*. They go on a separate list, `kõnekeel`:
- a colloquial word is introduced like a new word, glossed with the mark "colloq." / «разг.»;
- after that it is learned like any other word;
- it takes one of the places for new words (section 4.2), so a dialogue seldom brings more than one.

## 5. A text page

1. Title, format, Aste, topics, series, review badge (section 6.4).
2. Audio player with the speed menu, when the text has audio (none since 28.12, section 8).
3. The story.
4. New words, one line each: `form ← lemma — translation`, the translation in the interface language (section 2). Under them, in the same form, "Still learning": the words of this text that earlier texts introduced and that the reader has met in fewer than 4 texts so far (section 4.3). The page builds this block by itself.
5. Two or three comprehension questions in Estonian: multiple choice with three options or õige/vale. They paraphrase the text rather than quote it, so the answer cannot be found by matching words. After an answer, a short explanation in simple Estonian. Answers are stored but do not count toward words read.
6. Explainers only: the block **Allikad** with links to the sources (section 6.3).
7. The word-level make-up of the text: the share of story tokens whose lemma is A1, A2, B1 or outside the lists, for example `A1 71% · A2 22% · B1 5% · other 2%`, drawn as a thin bar with the figures in its legend. Names and numbers are left out. etLex has no B2 list, so anything above B1 is "other".
8. "Read" and, after the first time, "Read again", with the number of times the text was read, and under it today's words against the daily goal (section 7.5); the rating easy / fine / hard.
9. Footer: the audio credit, when there is audio.

## 6. Quality

### 6.1 Automatic check

`check` runs per text and blocks a text that fails:
- length within the curve for its Aste;
- no more new words than section 4.2 allows, and none in every third text;
- every new word is in the word list, or is an A1 word outside the core, and appears at least 3 times;
- every other word is known, or an earlier text glossed it (section 4.3); all words to look up stay within 4 in 100;
- colloquial words only through the kõnekeel list;
- every glossed word has a Russian and an English translation;
- an explainer has a non-empty Allikad block;
- every speaker is known, and no two speakers of a text share a voice;
- every question has exactly one correct answer.

A course report does not block. It lists the introduced words that have not reached 4 texts yet: they go into the next texts first.

Dropped from the predecessor: law references, law editions, the exam word list, the local elections rule.

### 6.2 AI review

A fresh agent that did not write the texts reviews each writer's run and lists:
- facts not supported by the text's sources (section 6.3);
- Estonian errors and unnatural phrasing, especially calques from English or Russian;
- an error in the line of a character who is learning Estonian (Vika): every such line is correct, unless it is a mix-up that meets every condition of section 3.4; the same holds for questions, explanations and glossary forms that quote her;
- grammar or sentence length above the text's Aste, which the check does not see;
- wrong Russian or English translations;
- questions with more than one defensible answer, and questions that quote the text instead of paraphrasing it;
- in a series: contradictions with earlier episodes and with `series/<id>.md`;
- breaches of neutrality (section 3.5).

Each finding is fixed, then the check runs again.

### 6.3 Sources (Allikad)

AI can state invented dates and details with confidence, so every explainer rests on sources:
1. Before writing, the writer reads two to four reliable sources: Estonian Wikipedia, ERR, EKI, museum sites, Visit Estonia.
2. Under the text, after the questions, the block **Allikad** lists them as links.
3. The reviewer checks every factual statement against them. A statement no source supports is fixed or removed.
4. Stories and series need no Allikad when they are pure fiction. Real details in them (the Colosseum, the Vatican, a custom) are checked the same way; a link is optional.

### 6.4 Human review

A person reviews texts when there is time; the reviewer may change later. The site and the public repository never name the reviewer, not even by role.

Workflow:
1. A script exports a batch to `.docx`: the Estonian texts and questions only, no translations.
2. The author uploads it to Google Drive, opens it as a Google Doc and shares it with the reviewer.
3. The reviewer edits in Suggesting mode and writes "✓" in the heading of every checked text.
4. The author downloads the document as `.docx`, where the suggestions become tracked changes, and puts it in `reviews/`.
5. The agent applies the changes, regenerates the audio of the changed segments only (when texts have audio), and marks the texts with "✓" as reviewed with the date.

Publication does not wait for review. An unreviewed text shows a small mark "AI-tekst, ülevaatamata". A reviewed text shows the badge "Kontrollitud" with the date. When a reviewed text changes, the badge goes away until the next review. The library can filter to reviewed texts.

The reviewer checks the Estonian text and the questions. The author checks the Russian translations; the agent checks the English ones, and readers report errors.

## 7. Progress

### 7.1 Words read

The main measure is **words read**, as in LingQ. Active reading time was rejected: a page can stay open while nobody reads it. The daily goal uses a rough conversion of about 100 words a minute (section 7.5); audio time and hours of input come later (BACKLOG).

- Marking a text "Read" adds the number of word tokens of its story. Glossary, questions and Allikad do not count.
- "Read again" adds the full count again, at most once a day per text. The text shows how many times it was read.
- Only texts of this project count. The author starts from zero; the predecessor's 30 000 words are not carried over (author, 17.12).

### 7.2 CEFR bars

The progress page shows, for each of A1, A2 and B1, two bars:
- **met**: lemmas of that list that occur in at least one text the reader marked read;
- **familiar**: lemmas met in at least 4 different texts, the rule by which a word counts as known on the text pages (section 4.3). Rereads add words read, not different texts. This is the reader's own reading; the familiar words of section 4.3 are another thing, a fixed list.

For example `A2: met 640 / 1022, familiar 410`. The totals count distinct lemmas, each at its lowest level: 694 A1, 1022 A2 and 2771 B1, fewer than the list entries because homonyms share a lemma and some words are listed on two levels. Familiar for at least 80% of the A2 lemmas is the guide for a confident A2 in reading; the bars mark 80% on every level. It measures vocabulary, not grammar or speaking, and the threshold may move later.

How tokens become lemmas for the bars: a token counts toward its first analysis that etLex lists; a compound that etLex lacks counts toward each listed part (*lennujaam*: *lend*, *jaam*); a multiword lemma (*nõus olema*) counts where its words occur close together. Names, numbers and punctuation are left out, as in the make-up of a text.

### 7.3 Tase: the reader's level

The reader's level by words read. The thresholds roughly double, calibrated to the real pace of 1-2 batches a week (about 3-5 thousand new words a week, plus rereading). The scale of Dreaming Spanish in hours would put level 2 a year away.

| Tase | Words read | Rough guide, reading only |
|---|---|---|
| 1 | 0 | start: the most common A1 words |
| 2 | 10 000 | early A2 |
| 3 | 30 000 | about a third of the A2 vocabulary |
| 4 | 75 000 | most of the A2 vocabulary |
| 5 | 150 000 | A2 vocabulary covered, early B1 |
| 6 | 300 000 | most of the B1 vocabulary |
| 7 | 600 000 | reading at B2 |

How the guide was estimated: a word sticks after about 8-12 encounters in context. With the curve of 28.12 all of Aste 0-7 is about 600-750 texts of about 150 words, 85-110 thousand words, and Aste 1 ends at about 13-17 thousand. B1 (2771 lemmas) at the same pace is another 210-280 thousand words, fewer if the texts grow by then. The thresholds stay as the author chose them; the guide beside them was reworded on 28.12 to fit these figures. The site shows the guide next to Tase, marked "approximate, reading only". The thresholds may be recalibrated on real data.

### 7.4 What to read next

The library's "Read next" block recommends texts from the lowest Aste in which the reader has read fewer than 80% of the texts, plus "Continue the series". The reader can pick an Aste by hand; every text stays visible.

### 7.5 Daily goal

A bar of today's words read against a goal in words that each reader sets. It supports the habit of reading at least one text a day without pressure.

- **Unit: words**, the measure the site already counts. Minutes would depend on each reader's speed. The presets show approximate minutes.
- **Presets**: 100 words (one text: no text of the library is shorter), 500 (≈ 5 min), 1 500 (≈ 15 min), 3 000 (≈ 30 min); the reader's own number from 10 to 20 000; or no goal. **Default: 100 words**, so any one text reaches it, at every Aste.
- **What counts**: the words of the texts marked read today, by the rule of section 7.1: a reread counts in full, at most once per text per day. Listening without "Read" does not count.
- **Day**: the local calendar day, as in 7.1. The bar starts again at midnight, also in a page left open overnight.
- **Where**: a bar on top of the Library and of the Progress page, and a line "Today: N / goal" under "Read" on the text page. The goal is changed from the bar ("change") and in Settings. With no goal, the Library and the text page show nothing and Progress offers to set one.
- **Reached**: the bar turns green and says "Done for today". The history by day on Progress marks the days that reached their goal with ✓, each day by the goal that held that day.
- **No streak** and no calendar of goal days for now (BACKLOG): a streak punishes a missed day. Duolingo found that learners with the highest daily goal were the least likely to keep a streak, and unlinked the streak from the goal ([blog, 2020](https://blog.duolingo.com/improving-the-streak)). Missing one day does not slow the forming of a habit; many missed days do (Lally et al. 2010, European Journal of Social Psychology).
- **Storage**: a `goal` event in the log, last one wins, like the speed; 0 means no goal. Export and import carry it; it does not count toward the backup reminder (section 9.6).

How the minutes were estimated (21.12.2026):
- Our audio, measured on the 16 texts of Aste 1: 136 words a minute at 1× (115-159 per text; dialogues 120, stories 139, explainers 142), 164 without the pauses between phrases. So 5 / 15 / 30 minutes of listening are about 680 / 2 040 / 4 090 words at 1× and 510 / 1 530 / 3 070 at 0.75×. The voices speak at about 5 syllables a second (a rough count), close to Estonian adults reading aloud: 4.4 syllables a second in Lippus et al. 2023, 4.9-5.3 in Meister & Meister 2022.
- Reading: native readers of English read 238-260 words a minute silently (Brysbaert 2019, a meta-analysis). The same text translated is read at 228 words a minute in English and 161 in Finnish, whose long, case-marked words are like Estonian ones (IReST, Trauzettel-Klosinski & Dietz 2012). Readers in a second language are much slower: below 100 words a minute is common, for example 139 with good comprehension and 61 without (Hirai 1999, cited by Brysbaert). No study of learners of Estonian was found, so the speed of an A2 reader of our Aste 1 texts is an estimate: 60-100 words a minute (not verified).
- Rule of thumb: about **100 words a minute** of reading or listening at A2. Aste 1 words are short (4.7 letters, like English); longer words at higher Aste will lower the figure, so the hints may be recalibrated on real data.
- One Aste 1 text of the old curve, about 165 words, is about 1.2 minutes of audio and 2 minutes of silent reading, and about 5 minutes with the audio, the glossary and the questions (an estimate).

## 8. Audio

**The site has no audio since 28.12** (author): a better way of making it is being looked for, and all audio will be made anew. The MP3 files and `timings.json` of the first 34 texts were removed with the Voices page (`src/pages/_voices.astro`; the underscore keeps it out of the build). The player, the scripts (`pnpm tts`) and the voices in `content/characters.json` stay: when `public/audio/<id>/` has files again, `pnpm sync` sets the `audio` field and the page shows the player. New texts are written without audio until the author chooses the method.

How it was made before, as in the predecessor: Neurokõne by TartuNLP, synthesised in advance per segment, joined, encoded as MP3 48 kbit/s mono and served as static files with `timings.json`. The audio of a text is committed with its batch, and only changed texts are regenerated. A comparison with other Estonian TTS is in BACKLOG.

Neurokõne terms: commercial use only with TartuNLP's written consent; no political purposes; the voice model is CC BY-NC-SA 4.0. Every page with audio credits "Heli: Neurokõne (TartuNLP)".

## 9. Platform

### 9.1 Stack

As in the predecessor: Astro, Preact islands, TypeScript, pnpm, Node 24; Python 3.12 through uv for EstNLTK; ffmpeg for MP3. Code is copied from `estonian-constitution-ci` and stripped of the law and exam parts.

### 9.2 Hosting

New public repository `github.com/ALapina/estonian-ci` (created by the author on 17.12), deployed by GitHub Actions to `https://alapina.github.io/estonian-ci/`. The origin `alapina.github.io` is shared with the predecessor, so the browser storage key carries the project name. The name of the app and a domain of its own come later (section 13).

### 9.3 PWA

The site is a Progressive Web App, used on iPhone, Android and a computer without an app store:
- iPhone: Safari → Share → Add to Home Screen. Android: Chrome → Install app;
- its own icon, full screen without the address bar;
- offline reading of the texts already opened or saved (with their audio, when they have it), through a service worker.

On iOS a Home Screen app keeps its storage apart from Safari: progress made in Safari does not appear in the installed app, and the other way round. Safari may also delete the data of a site unused for 7 days; Home Screen apps are reported to be exempt, but Apple does not document it (not verified). So the backup export is required (section 9.6).

The layout is minimal and works on phones and computers alike.

### 9.4 Screens

- **Library**: the daily goal bar (section 7.5), then "Read next" and "Continue the series"; filters by Aste, format, topic, series, unread, reviewed.
- **Series**: description and episodes in order.
- **Text**: section 5.
- **Progress**: the daily goal bar; Tase with the way to the next threshold and its guide, words read, texts read, rereads and reading days, the Tase scale, the CEFR bars, history by day (words and texts per day, the last 14 reading days first, ✓ on the days that reached the goal).
- **Settings**: interface language, audio speed (only when a text has audio), daily goal, export and import, later the account.
- **About and Privacy**.

### 9.5 Interface languages

English (default), Russian and Estonian, switched in Settings. The Estonian interface is extra input; it shows both translations of a word (section 2). Study content stays Estonian in every interface: texts, questions, explanations, Allikad and the review badges.

Every interface string is in the page in all three languages, and the language stored in the browser picks one before the page is drawn, so the static pages and the offline copies need no version per language. The language is an event in the log, so an import carries it.

### 9.6 State and sync

All state lives on the device as an **event log**: "text X read, N words, time", "text X rated", "question answered", "speed changed", "language changed", "daily goal changed". Words read, Tase, the CEFR bars, reread counts and today's words against the goal are computed from the log.

- State refers only to stable ids: a text keeps its id once published.
- Storage is wrapped in try/catch; the site works without it.
- **Manual sync**: Export writes the whole log to a file or copies it as text. Import **merges** a log into the local one and drops duplicates; nothing is overwritten. So the author can sync phone and computer in either direction, even after reading on both in between.
- After a merge the same text may have a read from each device on one day; only the first counts, so the once-a-day rule of section 7.1 holds.
- Transfer: as a file (iPhone share sheet: AirDrop, Telegram, Files; a download elsewhere), or as text through "Copy as text" and paste.
- If the last export is more than 14 days old, the home screen shows a quiet "Make a backup" line. It counts only progress made in this browser that no export holds yet: with nothing new since the last export, or only imported events, there is no reminder. Before the first export the 14 days run from the oldest such event.

Phase 2 adds accounts on the same log (section 10).

## 10. Phases

New texts come out from the first week whatever the phase.

| Phase | What appears |
|---|---|
| 0 | repository; etLex A1/A2/B1 import; the A2 split into Aste; the predecessor's pipeline (lemmatiser, check, TTS) adapted; the first batch; Library and Text pages; PWA install and offline |
| 1 | words read, Read again, comprehension questions, the CEFR bars and the Progress page, the interface switch RU/EN/ET, export and import with merge, the backup reminder |
| 2 | accounts and sync, see below |

Phase 2, decided so far:
- sign-in by email and a 6-digit code typed in the app. A magic link would open in Safari, not in the installed PWA, so the session would land in the wrong storage;
- the account holds only the email and the event log; texts and audio stay static;
- on sign-up the local log merges into the account;
- the app works fully without the backend and syncs when it can;
- a Privacy page and "delete my account and data" (GDPR);
- email through Resend; it needs a domain of our own for the sender address;
- backend: Supabase Cloud (free tier; a free project pauses after a week without activity) or a small own API with SQLite on the author's Hetzner VPS (2 vCPU, 4 GB RAM, 40 GB disk, 20 TB traffic). Self-hosted Supabase needs about ten containers, tight on 4 GB. Chosen when phase 2 starts.

## 11. Rights and licences

- Code: MIT.
- Texts, translations, questions and audio: CC BY-NC-SA 4.0. Others may copy and adapt with credit, not commercially, and must share adaptations under the same licence. The author keeps the copyright and may use the texts commercially herself. The licence matches the Neurokõne voice model. Texts already published under it cannot be withdrawn from it; new texts may get another licence.
- Base vocabulary: etLex lists of the Eesti Keele Instituut, CC BY 4.0, credited.
- Frequency list: Eesti keele ühendkorpus 2021 lemma frequencies, Eesti Keele Instituut, CC BY, credited (the licence is not fully verified, section 13).
- Before any monetization: TartuNLP's written consent for the audio, or another TTS (BACKLOG).

## 12. How a batch is made

Texts come in two ways. A scheduled task on the author's Mac writes 3 texts a day, about 20 a week, from a plan she approves a week ahead; it commits to the local `main`, and she reads and pushes, which publishes. The rules of such a run are in `docs/batch.md`, "Daily run". The author can also start a batch of 5-10 texts by hand with "next batch" and short feedback. Outline, detailed later in `docs/batch.md` as in the predecessor:
1. Feedback: adjust new words within the curve; add the author's difficult words to the next texts.
2. Plan the texts: Aste, format, topics, series, new words.
3. Writers in parallel; a series episode reads `series/<id>.md` first; an explainer reads its sources first.
4. Lemmatise and `check`; a failing text goes back to its writer.
5. AI review (section 6.2); fix and recheck.
6. Audio: skipped until the new method is chosen (section 8).
7. Update the lexicon and the series memory; build; report to the author in Russian.
8. Write the batch's lessons into the files, because the next batch starts in a new session.
9. When the author asks: the review export, and commit and push.

## 13. Open questions

- The app's name and a domain. Checked and rejected on 17.12: Saan aru (saanaru.com is a language-learning service), Keel selgeks (a textbook), Lugemik and Lugemisnurk (generic words). Loeme is taken by an unrelated iOS app; Jutukas is close to the Tallinn language school Jutukas Papagoi. A name counts as free only after an extended search, `.com` and `.ee`, App Store, Google Play and GitHub all come back empty.
- Whether dialogues need a spoken-language frequency list too (OpenSubtitles, FrequencyWords `et_50k`, CC BY-SA, word forms to be lemmatised), if colloquial words come too late with the EKI list. Decide after the first dialogues.
- The phase 2 backend: Supabase Cloud or an own API on Hetzner.
- The reading speed behind the daily goal's minute hints (section 7.5, not verified): 60-100 words a minute for an A2 reader is inferred from studies of English as a second language. Check it against real reading when the reader's own speed or listening time is measured (BACKLOG).
- The licence of the frequency list (not verified). Its metashare.ut.ee record gives "CC - BY" in the licence field, while the page footer links CC BY-NC-SA 3.0, which may concern only the record's text. Either way our use is credited and non-commercial; before any monetization, ask EKI. Cite as: Hein, Indrek 2022. Eesti keele ühendkorpuse 2021 lemmade ja sõnavormide sagedusloendid. Eesti Keele Instituut. DOI: 10.15155/3-00-0000-0000-0000-08D1FL.

## 14. Decision log

| Date | By | Decision |
|---|---|---|
| 16.12 | author | A new project after the citizenship exam: comprehensible input on many topics, in the spirit of Dreaming Spanish |
| 16.12 | author | Progress is measured, as on Dreaming Spanish |
| 16.12 | author | Text first, audio as support; listening-first and video wait for real voices |
| 16.12 | author | A hybrid library of standalone texts and series |
| 16.12 | author | A list of new words under each text; tap-to-translate goes to BACKLOG |
| 16.12 | author | A new repository; public; used by the author, her husband and friends; non-commercial for now |
| 16.12 | author | Batches of 5-10 texts, one or two a week; no daily target |
| 16.12 | author | Topics: Estonia, travel, and a wide range proposed by the agent; texts on request |
| 16.12 | author | Formats: stories and series, dialogues, explainers; simple news was added and dropped on 17.12; no podcast |
| 16.12 | author | PWA on iPhone and Android, no app store; minimal design |
| 16.12 | author | A person reviews texts, never named, not even by role; the site shows that a text was reviewed |
| 16.12 | author | All A1 words count as known; new words start at A2; vocabulary from etLex (Sõnaveeb teacher tools) |
| 16.12 | author | Words read instead of active reading time |
| 16.12 | author | Accounts and sync between phone and computer, with local progress for readers without an account; a possible base for monetization |
| 16.12 | author | Aste steps of about 150 A2 lemmas by frequency; the library recommends the reader's Aste |
| 16.12 | author | Human review through a Google Doc in Suggesting mode |
| 16.12 | author | The reviewer is never named on the site; the reviewer may change |
| 16.12 | author | Two or three comprehension questions per text |
| 16.12 | author | A new cast for the series |
| 16.12 | author | Interface switch RU/EN/ET, English by default; translations follow the interface, both in the Estonian interface |
| 16.12 | author | Neurokõne audio as in the predecessor |
| 17.12 | author | Tase thresholds 0 / 10k / 30k / 75k / 150k / 300k / 600k, starting from zero |
| 17.12 | author | Read again counts in full, with a visible reread count |
| 17.12 | author | CEFR make-up of each text and CEFR bars on the progress page; no change to the plan |
| 17.12 | author | Email and a 6-digit code for phase 2 sign-in; merge on sign-up; Privacy page and account deletion |
| 17.12 | author | Licences as in the predecessor: MIT for code, CC BY-NC-SA 4.0 for content |
| 17.12 | author | Every glossed word has Russian and English translations; the reviewer checks Estonian only |
| 17.12 | author | Comprehension questions paraphrase, with an explanation |
| 17.12 | author | A kõnekeel list for colloquial words |
| 17.12 | author | Simple news dropped |
| 17.12 | author | The curve of section 4.2 |
| 17.12 | author | The first series: Liis, Tanel and Vika travel to Rome; not tied to a date |
| 17.12 | author | Screens of section 9.4; phases of section 10 |
| 17.12 | author | Working name `estonian-ci` at `alapina.github.io/estonian-ci/`; the app's name later |
| 17.12 | author | Read next: the lowest Aste with fewer than 80% of its texts read |
| 17.12 | author | Allikad and a fact check for explainers and real details |
| 17.12 | author | The check and the AI review of sections 6.1 and 6.2 |
| 17.12 | author | A memory file per series |
| 17.12 | author | Phase 0-1: local storage only, manual sync; the server waits for phase 2 |
| 17.12 | author | Event log with merge on import; transfer as a file or as text; backup reminder after 14 days |
| 17.12 | author | Phase 2: the app works without the backend; the account holds only the email and the log; email through Resend |
| 17.12 | author | Tase shown with an approximate CEFR guide, reading only |
| 17.12 | author | Aste order by EKI's ühendkorpus 2021 lemma frequencies, with topic borrowing of 1-2 words from a later Aste |
| 17.12 | author | B1 steps sized like A2 by texts: about 25 texts, about 225 lemmas, Aste 8-20 |
| 17.12 | agent | Event log as the state model, so manual sync and later server sync merge without conflicts |
| 17.12 | agent | Sign-in by code rather than magic link, because of PWA storage on iOS |
| 17.12 | agent | Text ids are four-digit numbers in order of writing (`0001`), never reused; the library sorts by Aste, not by id |
| 17.12 | agent | Aste split (`pnpm aste`): lemmas compared in lower case, counts summed over case variants; a lemma already on a lower level stays there (17 in A2, 23 in B1). The corpus list counts single words only, so the multiword lemmas (21 in A2, 204 in B1, mostly particle verbs) are spread evenly over the steps of their level, more frequent words first. Result: Aste 1-6 have 145 lemmas, Aste 7 152; Aste 8-19 about 212, Aste 20 230 |
| 17.12 | agent | Only the corpus counts of our lemmas are committed (`content/vocab/frequency.json`); the 17 MB list stays in `.cache/` |
| 17.12 | agent | Known words inside an Aste: the new words of earlier texts (lower id) of that Aste or below count as known; unplanned (`extra`) words do not. The planned words of earlier `content/plan.json` entries count too, so a batch is written in parallel |
| 17.12 | agent | Lengths by format: dialogues take the lower 60% of the Aste's range, stories the middle 60%, explainers the upper 60% (Aste 1: 120-168, 136-184, 152-200) |
| 17.12 | agent | New and borrowed words together fill the curve's number of new words; colloquial words come on top, at most 3 a text; every planned word, colloquial ones included, occurs at least twice. A choice question has exactly three options |
| 17.12 | agent | The kõnekeel list starts with 29 words in `content/vocab/konekeel.json`; okei, ju, vist, jah, aitäh, tere and appi are etLex A1 and so known from the start |
| 17.12 | agent | Voices: narrator peeter, Liis liivika, Tanel kalev, Vika vesta. Rome series details beyond 3.4 (Vika a hairdresser in Lasnamäe who met Liis at her evening drawing class, Kalamaja, five days in January) are marked "agent" in `series/rooma.md` |
| 17.12 | agent | Phase 0 already stores the event log (localStorage key `estonian-ci`, events read, undo, rate, answer, speed) and shows Read, Read again once a day, the reread count and the total of words read; Progress, export and import stay in phase 1 |
| 17.12 | agent | Until the interface switch of phase 1, the glossary shows both the English and the Russian translation |
| 17.12 | agent | Text page extra: "Words from other texts", the non-A1 words of the story that other texts introduced, with translations from the lexicon, for readers who start anywhere |
| 17.12 | agent | Dialogues have no narrator: every paragraph is one speaker's turn and the page shows the name |
| 17.12 | agent | PWA: the service worker is written at build time; it precaches the app shell, keeps every page read once (network-first), and serves texts saved with "Save text and audio for offline" from their own cache, with byte ranges for Safari. Icons are drawn by `pnpm icons`. The installed app is called "Estonian CI" until the app has a name |
| 17.12 | agent | The review badge stores the date and a hash of title, story and questions; any change drops the badge. `reviews/` is gitignored, because tracked changes in the reviewed `.docx` carry the reviewer's name |
| 17.12 | agent | Phase 0 also has the Series page and the voice samples page; both cost little and the author can hear the agent's voice choices |
| 17.12 | agent | A borrowed word may come from outside etLex (beyond B1, e.g. päkapikk): a topic word that a text cannot do without counts as borrowed, not as an extra |
| 17.12 | agent | Lemmatiser and check: a compound part counts as known when its plural-only lemma is known (jõulu- in jõuluvana from jõulud); a comparative or superlative carries its positive (soojem → soe, parem → hea); adverbs that etLex lists but Vabamorf reads as a case form get their own lemma (näiteks, not näide) |
| 17.12 | agent | Side characters of one text (a dialogue's café friends) live in the text's `cast` with their own voices, never a voice of the narrator or of a series character |
| 17.12 | agent | Audio URLs carry `?v=<hash of MP3 and timings>` (set by `pnpm sync`): a text whose audio was regenerated is never played from an old offline copy; the offline button then says the copy is out of date, and saving again drops the old recording |
| 18.12 | author | Aste 1 allows a short simple past in characters' lines (*kaotasin*, *tulid*); the narration of stories and explainers stays in the present tense |
| 18.12 | agent | Interface languages: every string is rendered in English, Russian and Estonian and CSS shows the one on `<html data-lang>`; a head script sets it from storage before the first paint. Islands draw visible text the same way and switch only attributes and `<option>` texts after hydration. No per-language routes, so offline copies and links stay as they are |
| 18.12 | agent | The interface language is a `lang` event in the log, last one wins like the speed, mirrored under the storage key `estonian-ci-lang` for the head script. The glossary now shows the translation of the interface language, both in Estonian (replaces the phase 0 row on showing both) |
| 18.12 | agent | Interface labels: formats Story / Рассказ / Lugu, Dialogue / Диалог / Dialoog, Explainer / Статья / Teabetekst; Aste and Tase stay as terms in every language. The About page is written in all three languages |
| 18.12 | agent | Export file `estonian-ci-<date>.json`: `{app, version, exported, events}`, compact JSON, the same text for "Copy as text". Import accepts it, the stored object or a bare list of events; refuses another app's file, files over 10 MB and text without one valid event; adds events with new ids only and keeps the log in time order. Phones and tablets with file sharing get the share sheet, other devices a download; without clipboard access the text is shown to copy by hand |
| 18.12 | agent | The time of the last export is kept per browser beside the log (`exported`), not as an event, so an import never resets another device's reminder. The reminder counts only this browser's reads, rates, answers and undos not yet exported |
| 18.12 | agent | Words read counts at most one read per text and local day even after a merge; undo removes all of that day's reads of the text |
| 18.12 | agent | Progress page: the per-text lemma counts travel in the page as JSON (no extra request), and the page and Settings join the precached app shell, so both open offline. Tase is the hero figure with a meter to the next threshold; the CEFR bars are meters (met, familiar) per level with a dashed 80% mark; the history lists days with a bar of words and the texts read. Colours come from one blue ramp checked with the dataviz palette rules, its own steps in dark mode |
| 18.12 | agent | The make-up of a text is drawn as a thin segmented bar in four ordinal blue steps (A1 → other) with a legend of the figures; the text figures stay, so nothing depends on colour |
| 18.12 | agent | The header carries Library, Progress, Settings and About; the library's words read links to Progress |
| 18.12 | agent | Characters who recur outside a series (Kadri, Helgi) go to `content/characters.json` with a note of their facts and the texts they appear in, so later writers keep them; each gets a sample sentence on the Voices page |
| 18.12 | author | Aste 1 also allows short *sest* clauses and short indirect questions, and a short simple past in question explanations; *et/kui* clauses, relative clauses and modals stay from Aste 2 on |
| 21.12 | author | A reader never meets an uncorrected error: Vika and any other character learning Estonian speak correct Estonian and sound like learners only through simple words, hesitation or asking for a word. A mix-up stays only when the scene depends on it, and another character then corrects it clearly on the page. The AI review checks this (sections 3.4, 6.2) |
| 21.12 | author | A soft daily goal in words, set by each reader, to keep the habit of reading at least one text a day; it replaces the "no daily target" of 16.12 |
| 21.12 | author | Goal presets 100 (one text), 500 (≈ 5 min), 1 500 (≈ 15 min), 3 000 (≈ 30 min), an own number, or no goal; default 100 words; the presets show approximate minutes at about 100 words a minute |
| 21.12 | author | The goal bar on top of the Library and the Progress page and a line under "Read" on the text page; the goal is changed from the bar and in Settings |
| 21.12 | author | Today's words count by the rule of 7.1 (a reread at most once per text a day); the day starts at local midnight |
| 21.12 | author | No streak counter: ✓ on the days that reached the goal in the history by day; a streak and a calendar of goal days go to BACKLOG |
| 21.12 | agent | The goal is a `goal` event in the log (0 = no goal), last one wins like the speed, so export and import carry it; it is a setting, so the backup reminder ignores it. A past day is judged by the last goal set by the end of that day, and days before the first goal event by the default |
| 21.12 | agent | The bar keeps its place, hidden, until the log is read, so the library does not jump; it moves to the new day by a timer at local midnight and whenever the page comes back to the front. The meter of the Progress page is shared with it |
| 21.12 | agent | Minute hints measured on our audio (136 words a minute at 1× on Aste 1) and estimated for an A2 reader (60-100 words a minute); details and sources in 7.5 |
| 21.12 | agent | Service worker: offline, a page of the app shell (Library, Progress, Settings, About, Voices, series) opens from this version's shell before the pages cache, because a copy read before an update names scripts the update removed and its islands would not start. Hashed assets are matched ignoring Vary, so a server that sends `Vary: Origin` (the local preview) still serves module scripts offline |
| 22.12 | author | A learner character's mix-up is allowed only under the conditions of section 3.4: two real words, a mistake the reader could make, a correct word met before, heard wrong once and right at least three times, corrected at once, and brought back later. Research on other people's errors found no gain for memory. *soovib* / *soovitab* in 0002 was rewritten without the wrong word, because *soovitama* was new there; *kokk* / *kook* in 0009 stays |
| 22.12 | author | Every batch gets a new session, and ends by writing its lessons into the files: a long session would be compacted by its second batch and lose details, while the files carry the rules, the plan and the series memory |
| 22.12 | author | About 20 texts a week: a scheduled task writes 3 a day. The topics of a week are approved in advance; a run may commit to the local `main`, and only the author pushes |
| 22.12 | author | The first week is approved (0017-0037): the end of the Rome series, the last texts of Aste 1, the first of Aste 2, and a second series, Vana kiri, in four episodes with Kadri, Helgi, Martin and Toomas |
| 22.12 | agent | A daily run writes its texts one after another in a new session on Opus 5.6 at high effort, without a worktree, because the next run needs the words and episodes of the last one. It stops while 6 or more texts wait for a push, so unread texts do not pile up |
| 28.12 | author | The texts are too hard: she looks words up all the time and loses the wish to read every day. A text has two or three new words, counting every line of the glossary; a word stays in the glossary until it was met in 4 different texts; every third text has no new words. A light entry comes first: 15-20 texts of 100-120 words with one new word or none (sections 4.2, 4.3; replaces the curve of 17.12 and "all A1 words count as known" of 16.12) |
| 28.12 | author | Length stays at 120-180 words until she says it feels easy |
| 28.12 | author | The 34 existing texts are rewritten to the new difficulty; no texts are added for the light entry. The plan 0035-0058 stays as it is, and the daily task is changed so that new texts follow the new difficulty |
| 28.12 | author | All audio is taken off the site; it will be made anew with a better method |
| 28.12 | agent | Aste 0 for the light entry, texts 0001-0018, 100-130 words. 0019-0028 are Aste 1, 0029-0034 Aste 2. The plan entries of 0001-0034 keep their old words, and the check no longer compares those texts with them |
| 28.12 | agent | The core and the familiar words come from the predecessor's 105 texts, the only record of what the author has read: A1 words in at least 3 of them are known, A2 and B1 words in at least 8 are familiar (`content/vocab/core.json`, made once) |
| 28.12 | agent | The words of a plan entry are candidates: a text takes two or three of them, or none when it is a text without new words, and the rest are free again. So the plan stays while the number of new words falls |
| 28.12 | agent | "Still learning" replaces "Words from other texts" on the text page; a word is known or not by the texts with a lower id, not by the reader's own log, so the page stays static |
| 28.12 | agent | A new word occurs at least 3 times in the text that introduces it (was 2), and all words to look up stay within 4 in 100 |
| 28.12 | agent | These rules replace the agent rows of 17.12 on known words inside an Aste, lengths by format, and colloquial words on top of the new ones |
| 28.12 | agent | The Progress page follows the author's rule of 4 different texts: "familiar" was 5 meetings in 2 texts, rereads included, so a word could be familiar there and "Still learning" under a text. The rough guide next to Tase is reworded to the pace of the new curve; the thresholds of 17.12 do not change |
