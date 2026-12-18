// "Read" and "Read again" with the reread count, and the rating easy / fine / hard (DESIGN.md 5 item 8, 7.1).
// A read adds the story's word count to words read; a reread counts at most once a day per text.
import { useEffect, useState } from 'preact/hooks';
import { RATINGS, readToday, record, subscribe, summarise, type Rating, type TextProgress } from '../lib/state';

interface Props {
  id: string;
  words: number;
}

const LABELS: Record<Rating, string> = { easy: 'Easy', fine: 'Fine', hard: 'Hard' };

export default function ReadMarks({ id, words }: Props) {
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
    <section class="marks" aria-label="Reading">
      <div class="read-row">
        <button type="button" class="read-btn" disabled={!p || today} onClick={() => record({ type: 'read', text: id, words })}>
          {count === 0 ? 'Mark as read' : 'Read again'}
        </button>
        <span class="read-note" aria-live="polite">
          {count > 0 && (
            <>
              Read {count === 1 ? 'once' : `${count} times`}
              {today && ' · counted for today'}
              {lastToday && (
                <>
                  {' · '}
                  <button type="button" class="link-btn" onClick={() => record({ type: 'undo', event: lastToday.id })}>
                    undo
                  </button>
                </>
              )}
            </>
          )}
          {count === 0 && `+${words} words read`}
        </span>
      </div>
      <div class="rating" role="group" aria-label="How was it?">
        <span class="rating-label">How was it?</span>
        {RATINGS.map((r) => (
          <button
            type="button"
            class={`rating-btn rating-${r}`}
            aria-pressed={p?.rating === r}
            disabled={!p}
            onClick={() => record({ type: 'rate', text: id, rating: p?.rating === r ? null : r })}
          >
            {LABELS[r]}
          </button>
        ))}
      </div>
    </section>
  );
}
