# Backlog

Work outside the current phases. Decisions and the current plan are in [DESIGN.md](DESIGN.md).

Each task has two labels:
- origin: "author" means the author asked for it or approved it; "agent idea" means an agent proposed it and the author has not approved it yet;
- priority: "required" means the site will become wrong or break without it; "optional" means it makes the project better.

## Explaining the method

### About page or FAQ: levels and review (author; optional)
Done in part: the About page explains Aste, the new words, "Still learning", Tase, the checks and the sources in short. Still open is the fuller version. A page that explains, for readers who are not the author:
- Aste and Tase: what each is, the word ranges of Aste 1-7 and B1, the Tase thresholds and the approximate CEFR level each one matches (DESIGN 4.1, 7.3);
- how texts are checked: the automatic check, the AI review, sources for explainers, the human review and its badge (DESIGN 6);
- the sources behind the plan of words and texts: the etLex A1/A2/B1 lists (which words belong to which level), the EKI ühendkorpus 2021 frequency list (the order of words into Aste), Vabamorf (lemmas), the audio when it is back, and any source added later. In plain words, with links and credits (DESIGN 4.1, 11).

Where: a block on the About page, or a separate FAQ or blog-like page. Decide when the work starts.

## Progress

### Audio time and words into hours (author; optional)
When the audio is back, count listening time from the player separately, and show an estimate of hours of input from words read, using the reader's own reading speed. Decide how hours and words sit together on the Progress page.

Done in part on 21.12 for the daily goal (DESIGN 7.5): the old audio ran at 136 words a minute at 1× on Aste 1, and the goal's minute hints use about 100 words a minute for an A2 reader. Still open: listening time, the reader's own speed, hours of input, and the hints at higher Aste, where longer words lower the figure.

### Streak and calendar of goal days (author; optional)
A count of days in a row that reached the daily goal, and a calendar of goal days, as on Dreaming Spanish (DESIGN 7.5). Keep it gentle: a missed day must not feel like a loss. Duolingo found that high goals broke streaks and unlinked the streak from the goal; one missed day does not slow the forming of a habit (Lally et al. 2010). Ideas: count days with any reading rather than goal days, allow a rest day, show the week rather than a long chain.

### Outside input (author; optional)
Manual entry of input outside the project (series, ERR, courses), as on Dreaming Spanish. Decide the unit first: minutes or words.

## Reading

### Tap-to-translate (author; optional)
Tap a word in a text to see its lemma and translation. Also the base for marking difficult words and highlighting them in later texts.

## Content

### Simple news (author; optional)
Dropped on 17.12: ERR or Delfi may already publish news in simple Estonian. Reconsider later; if it returns, keep the neutrality rule and skip politics.

### Real voices, listening-first and video (author; optional)
If real speakers can be found: recorded audio, then a listening-first mode with the text hidden at first, and maybe video. A podcast format makes sense only then.

## Audio

### New audio for all texts (author; required for audio)
The Neurokõne audio is not good enough, and all audio was taken off the site on 28.12 (DESIGN 8). Compare other Estonian TTS on quality, price, licence and terms of use; the author chooses, then the audio of every text is made anew. In progress since 28.12.

## Platform

### Phase 2: accounts and sync (author; required for phase 2)
See DESIGN 10: email and code, the event log on a server, Resend, a domain, Supabase Cloud or an own API on the Hetzner VPS.

### The app's name and a domain (author; required before phase 2)
Rejected names and the checking rule are in DESIGN 13. The domain is needed for the Resend sender address.

## Monetization

### Prerequisites (author; optional)
Accounts are the likely base. Before anything paid: written consent for the audio from the maker of its TTS (TartuNLP for Neurokõne), or a TTS whose terms allow it; then the payment model.
