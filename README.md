# estonian-ci

Working title. A free library of short graded Estonian texts for learning Estonian by comprehensible input in the spirit of Dreaming Spanish: you read texts a little above your level, for their meaning, and the language grows with the amount you read.

Site: https://alapina.github.io/estonian-ci/ (a Progressive Web App: add it to the Home Screen on iPhone or install it on Android).

## How it works

- Stories and series, everyday dialogues and explainers about Estonia and many other topics.
- Texts start from the most common A1 words and teach the rest of A1 and A2, then B1. The A2 words of EKI's etLex list are ordered by corpus frequency and split into steps of about 150 words, **Aste** 1-7; B1 continues as Aste 8-20. The first texts, Aste 0, are a light entry. After them a text of 120-180 words adds two or three new words, each used at least three times and listed under the text with a translation; every third text adds none. A word stays in the list until it has come up in four different texts.
- Two or three comprehension questions in Estonian under each text; explainers list their sources (Allikad).
- No audio at the moment: it is being remade. The first recordings came from [Neurokõne](https://neurokone.ee/) by TartuNLP.
- Every text passes an automatic check and an AI review; some texts are also checked by a person, and the site marks them.
- The interface is in English, Russian or Estonian; word translations follow it (both in the Estonian interface).
- Progress (words read, the reader's level Tase, the words of the A1, A2 and B1 lists met so far, history by day) is computed from an event log in the browser; there are no accounts yet. Export and import move the log between devices and merge it.

## Documents

- [DESIGN.md](DESIGN.md): goals, method, difficulty, quality, platform, phases, decision log.
- [BACKLOG.md](BACKLOG.md): work outside the current phases.
- [CLAUDE.md](CLAUDE.md): working instructions for the AI agents that write the texts and the code; [docs/writing-texts.md](docs/writing-texts.md) and [docs/batch.md](docs/batch.md).

## Development

The project is built by AI agents. Prerequisites:
- Node 24 (`nvm install 24`) and pnpm;
- Python 3.12 through [uv](https://docs.astral.sh/uv/), for lemmatisation with EstNLTK;
- ffmpeg (`brew install ffmpeg`), for MP3 encoding.

Run `nvm use` and `pnpm install` in the project folder, then:

| Command | What it does |
|---|---|
| `pnpm dev` | local site at http://localhost:4321/estonian-ci/ |
| `pnpm build` | static site in `dist/`, with the service worker |
| `pnpm preview` | serves `dist/` locally |
| `pnpm import:base` | imports the etLex A1-B1 lists into `content/vocab/base.json` |
| `pnpm import:freq` | imports the ühendkorpus 2021 frequencies of our lemmas into `content/vocab/frequency.json` |
| `pnpm aste` | splits A2 and B1 into Aste 1-20: `content/vocab/aste.json` |
| `pnpm words <aste>\|a1 [--free]` | the word pool of an Aste, or the A1 words outside the core, and what the texts used; `--find <lemma>` looks a word up |
| `uv run scripts/lemmatize.py --texts <id...>` | lemmatises texts with EstNLTK (Vabamorf) |
| `pnpm check <id...>` | checks texts; `--report` lists the introduced words not yet met in 4 texts, `--learning <id>` the words to bring back in a text |
| `pnpm tts <id...>` | makes the audio of texts; `--voices` makes the voice samples |
| `pnpm sync` | sets the texts' audio fields and rebuilds the lexicon; `--reviewed <date> <id...>` marks a human review |
| `pnpm icons` | draws the app icons |

## Sources and credits

- Vocabulary levels: the etLex A1, A2 and B1 lists of the Eesti Keele Instituut (Sõnaveeb teacher tools), CC BY 4.0, in `content/vocab/base.json`.
- Word frequencies: Hein, Indrek 2022. Eesti keele ühendkorpuse 2021 lemmade ja sõnavormide sagedusloendid. Eesti Keele Instituut. DOI: [10.15155/3-00-0000-0000-0000-08D1FL](https://doi.org/10.15155/3-00-0000-0000-0000-08D1FL). Licence CC BY as stated on metashare.ut.ee. Only the counts of our lemmas are kept, in `content/vocab/frequency.json`.
- Lemmas: Vabamorf through [EstNLTK](https://github.com/estnltk/estnltk).
- Audio (off the site for now): Neurokõne, TartuNLP, University of Tartu. Rätsep, Lellep & Fishel (2022), "Estonian Text-to-Speech Synthesis with Non-autoregressive Transformers", Baltic Journal of Modern Computing 10(3).

## Licence

- Code (`src/`, `scripts/`, `integrations/`, configuration): MIT, see [LICENSE](LICENSE).
- Texts, translations, questions and audio: [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), see [LICENSE-CONTENT](LICENSE-CONTENT).

Not covered by these licences: the etLex list (CC BY 4.0, Eesti Keele Instituut) and the frequency counts (CC BY, Eesti Keele Instituut). The audio is synthesised with Neurokõne (TartuNLP) under the API's terms of use; its voice model is licensed CC BY-NC-SA 4.0.
