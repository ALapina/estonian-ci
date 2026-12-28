# estonian-ci

A public library of short graded Estonian texts for comprehensible input (the audio is being remade, DESIGN.md 8), in the spirit of Dreaming Spanish: stories and series, dialogues and explainers on many topics, from A2 to B1. The author reads it with her husband and friends. DESIGN.md records every decision and the reason for it; BACKLOG.md holds later work. The predecessor, `estonian-constitution-ci`, is finished; its pipeline was copied here and stripped of the law and exam parts.

## Language

- Repository text is English: code, comments, docs, commit messages, issues and pull requests.
- Study content is the exception: texts, questions, explanations and source titles are Estonian; every glossed word has a Russian and an English translation. The interface is English (Russian and Estonian come in phase 1).
- Talk to the author in Russian, keeping professional terms in English.

## Map

- `content/`: everything the site is built from. The contracts are in `src/lib/types.ts`.
  - `texts/<id>.json`: one text each; `plan.json`: the planned texts of a batch;
  - `characters.json`, `series.json`, `topics.json`;
  - `vocab/`: `base.json` (etLex A1-B1), `frequency.json` (ühendkorpus 2021 counts), `aste.json` (the Aste split), `konekeel.json` (colloquial words), `lexicon.json` (our translations of every glossed lemma), `core.json` (the words known from the start and the familiar ones, DESIGN.md 4.3).
- `series/<id>.md`: the memory file of a series: characters, voices, facts, what each episode told.
- `scripts/`: importers, Aste split, checks, lemmatiser, TTS, icons. Commands are the `package.json` scripts; the lemmatiser runs as `uv run scripts/lemmatize.py`.
- `src/`: Astro pages, Preact islands, the service worker template `src/sw.js`; `integrations/service-worker.mjs` writes `dist/sw.js` at build time.
- `public/audio/<id>/`: `story.mp3` and `timings.json` of each text; empty since 28.12, until the new audio is made.
- Node 24: run `nvm use` in the project folder first, because the machine's nvm default is Node 22.

## Tasks

- Writing or revising a text: read docs/writing-texts.md first.
- The author asks for the next batch: follow docs/batch.md. Propose the batch's composition to the author before writing.
- The scheduled task writes texts: follow "Daily run" in docs/batch.md.
- Changing the curve, the checks, the audio or the site: read the matching DESIGN.md section first (4 difficulty, 6 quality, 8 audio, 9 platform).
- A decision changes: edit DESIGN.md and add a row to its decision log (section 14). Engineering choices are the agent's; content and product decisions are the author's: ask her.

## Ground truth

- Facts in explainers rest on the sources listed in their Allikad block (DESIGN.md 6.3). Real details in stories are checked the same way.
- The human reviewer is never named, not even by role, anywhere in the repository or on the site (DESIGN.md 6.4).
- No real politicians or parties by name, no opinions on current politics (DESIGN.md 3.5).

## Git

- Commit and push only when the author asks. One exception: a daily run (docs/batch.md) commits its finished texts to the local `main`; it never pushes. Only the author pushes texts. GitHub Pages deploys `main` through `.github/workflows/deploy.yml`.
- Commits use the repo-local identity `Anna Lapina <alapina@outlook.com>`. The machine's global git email is a work address and stays out of this repository; after a fresh clone, set `git config user.name` and `user.email` before the first commit.
- When texts have audio again, `public/audio/<id>/` is committed together with its batch. Regenerate an MP3 only when its text changed: every version stays in git history (DESIGN.md 8).
