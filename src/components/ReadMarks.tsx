// "Read" and "Read again" with the reread count, and the rating easy / fine / hard (DESIGN.md 5 item 8, 7.1).
// A read adds the story's word count to words read; a reread counts at most once a day per text. Under the
// button, a line shows today's words against the daily goal (DESIGN.md 7.5).
import { useEffect, useState } from 'preact/hooks';
import { tr, ui } from '../lib/i18n';
import { RATINGS, readToday, record, subscribe, summarise, type TextProgress } from '../lib/state';
import { GoalLine } from './DailyGoal';
import T, { useLang } from './T';

interface Props {
  id: string;
  words: number;
}

export default function ReadMarks({ id, words }: Props) {
  const lang = useLang();
  // Null on the server and on first render, so hydration matches; the stored state arrives in the effect.
  const [p, setP] = useState<TextProgress | null>(null);
  useEffect(() => {
    const load = () => setP(summarise().texts[id] ?? { reads: [], rating: null, answers: {} });
    load();
    return subscribe(load);
  }, [id]);

  const count = p?.reads.length ?? 0;
  const today = readToday(p ?? undefined);
  const lastToday = today ? p!.reads.at(-1) : undefined;

  return (
    <section class="marks" aria-label={tr(lang, ui.reading)}>
      <div class="read-col">
        <div class="read-row">
          <button type="button" class="read-btn" disabled={!p || today} onClick={() => record({ type: 'read', text: id, words })}>
            <T m={count === 0 ? ui.markRead : ui.readAgain} />
          </button>
          <span class="read-note" aria-live="polite">
            {count > 0 && (
              <>
                <T m={ui.readTimes} a={[count]} />
                {today && (
                  <>
                    {' · '}
                    <T m={ui.countedToday} />
                  </>
                )}
                {lastToday && (
                  <>
                    {' · '}
                    {/* After a merge a day may hold the same text's read from two devices: undo them all. */}
                    <button type="button" class="link-btn" onClick={() => lastToday.ids.forEach((e) => record({ type: 'undo', event: e }))}>
                      <T m={ui.undo} />
                    </button>
                  </>
                )}
              </>
            )}
            {count === 0 && <T m={ui.plusWords} a={[words]} />}
          </span>
        </div>
        <GoalLine />
      </div>
      <div class="rating" role="group" aria-label={tr(lang, ui.howWasIt)}>
        <span class="rating-label">
          <T m={ui.howWasIt} />
        </span>
        {RATINGS.map((r) => (
          <button
            type="button"
            class={`rating-btn rating-${r}`}
            aria-pressed={p?.rating === r}
            disabled={!p}
            onClick={() => record({ type: 'rate', text: id, rating: p?.rating === r ? null : r })}
          >
            <T m={ui[r]} />
          </button>
        ))}
      </div>
    </section>
  );
}
