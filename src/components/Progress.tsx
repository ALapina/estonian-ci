// The Progress page (DESIGN.md 7, 9.4): Tase and words read, the CEFR bars, and the history by day with a
// tick on the days that reached the daily goal (7.5). The goal bar itself is its own island above this one.
// Everything is computed from the reader's event log and the per-text lemma counts that the page carries
// as JSON (#progress-data), so the page works offline once cached.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { LOCALES, num, TASE, tr, ui, type Lang } from '../lib/i18n';
import {
  CEFR_LEVELS,
  cefrProgress,
  CONFIDENT_SHARE,
  historyByDay,
  taseOf,
  totals,
  type ProgressData,
} from '../lib/progress';
import { goalOn, subscribe, summarise, type Summary } from '../lib/state';
import Meter from './Meter';
import T, { useLang } from './T';

interface Props {
  /** Link to a text: the prefix before its id, e.g. "/estonian-ci/t/". */
  textHref: string;
}

const RECENT_DAYS = 14;

function readData(): ProgressData | null {
  try {
    return JSON.parse(document.getElementById('progress-data')?.textContent ?? 'null') as ProgressData;
  } catch {
    return null;
  }
}

const dayLabel = (lang: Lang, day: string) => {
  const d = new Date(`${day}T12:00:00`);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString(LOCALES[lang], { weekday: 'short', day: 'numeric', month: 'short', year: sameYear ? undefined : 'numeric' });
};

export default function Progress({ textHref }: Props) {
  const lang = useLang();
  const [state, setState] = useState<Summary | null>(null);
  const [data, setData] = useState<ProgressData | null>(null);
  const [allDays, setAllDays] = useState(false);

  useEffect(() => {
    setData(readData());
    const load = () => setState(summarise());
    load();
    return subscribe(load);
  }, []);

  const cefr = useMemo(() => (state && data ? cefrProgress(data, state) : null), [state, data]);
  const days = useMemo(() => (state ? historyByDay(state) : []), [state]);
  if (!state) return null;

  const words = state.wordsRead;
  const t = taseOf(words);
  const sums = totals(state);
  const maxDay = Math.max(1, ...days.map((d) => d.words));
  const shown = allDays ? days : days.slice(0, RECENT_DAYS);
  const titleOf = (id: string) => data?.texts[id]?.title ?? id;
  // A past day is judged by the goal that held that day, so lowering the goal later changes nothing.
  const goalMet = (d: { day: string; words: number }) => {
    const goal = goalOn(state, d.day);
    return goal > 0 && d.words >= goal;
  };
  const anyMet = shown.some(goalMet);

  return (
    <div class="progress">
      {words === 0 && (
        <p class="empty-note">
          <T m={ui.nothingRead} />
        </p>
      )}

      <section class="tase" aria-labelledby="tase-h">
        <div class="tase-head">
          <h2 id="tase-h" class="hero">
            Tase {t.tase}
          </h2>
          <p class="tase-guide">
            <T m={TASE[t.tase - 1]!.guide} /> <span class="muted">(<T m={ui.approx} />)</span>
          </p>
        </div>
        {t.next !== null ? (
          <div class="tase-meter">
            <Meter value={words - t.from} max={t.next - t.from} kind="tase" />
            <p class="meter-caption">
              <span>{num(lang, t.from)}</span>
              <span>
                <T m={ui.toNext} a={[num(lang, t.next - words), t.tase + 1]} />
              </span>
              <span>{num(lang, t.next)}</span>
            </p>
          </div>
        ) : (
          <p>
            <T m={ui.topTase} />
          </p>
        )}

        <dl class="kpis">
          <div>
            <dt>
              <T m={ui.wordsRead} />
            </dt>
            <dd>{num(lang, words)}</dd>
          </div>
          <div>
            <dt>
              <T m={ui.textsRead} />
            </dt>
            <dd>{num(lang, sums.textsRead)}</dd>
          </div>
          <div>
            <dt>
              <T m={ui.rereads} />
            </dt>
            <dd>{num(lang, sums.rereads)}</dd>
          </div>
          <div>
            <dt>
              <T m={ui.readingDays} />
            </dt>
            <dd>{num(lang, sums.days)}</dd>
          </div>
        </dl>

        <details class="scale">
          <summary>
            <T m={ui.scale} />
          </summary>
          <table>
            <thead>
              <tr>
                <th scope="col">Tase</th>
                <th scope="col">
                  <T m={ui.wordsRead} />
                </th>
                <th scope="col">
                  <T m={ui.guide} />
                </th>
              </tr>
            </thead>
            <tbody>
              {TASE.map((row, i) => (
                <tr class={i + 1 === t.tase ? 'is-current' : undefined} aria-current={i + 1 === t.tase ? 'true' : undefined}>
                  <td>{i + 1}</td>
                  <td class="num">{num(lang, row.from)}</td>
                  <td>
                    <T m={row.guide} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p class="hint">
            <T m={ui.scaleNote} /> <T m={ui.approx} />.
          </p>
        </details>
      </section>

      {cefr && (
        <section aria-labelledby="cefr-h">
          <h2 id="cefr-h">
            <T m={ui.cefrTitle} />
          </h2>
          <div class="cefr">
            {CEFR_LEVELS.map((level) => {
              const p = cefr[level];
              return (
                <div class="cefr-level">
                  <h3 class="cefr-name">{level}</h3>
                  <div class="meter-row">
                    <span class="meter-label">
                      <T m={ui.met} />
                    </span>
                    <Meter value={p.met} max={p.total} kind="met" />
                    <span class="meter-figure">
                      <T m={ui.ofList} a={[num(lang, p.met), num(lang, p.total)]} />
                    </span>
                  </div>
                  <div class="meter-row">
                    <span class="meter-label">
                      <T m={ui.familiar} />
                    </span>
                    <Meter value={p.familiar} max={p.total} kind="familiar" mark={CONFIDENT_SHARE} />
                    <span class="meter-figure">{num(lang, p.familiar)}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <p class="hint">
            <T m={ui.cefrNote} />
          </p>
        </section>
      )}

      {days.length > 0 && (
        <section aria-labelledby="history-h">
          <h2 id="history-h">
            <T m={ui.history} />
          </h2>
          <ol class="history">
            {shown.map((d) => (
              <li>
                <div class="meter-row">
                  <span class="meter-label">{dayLabel(lang, d.day)}</span>
                  <Meter value={d.words} max={maxDay} kind="day" />
                  <span class="meter-figure">
                    {goalMet(d) && (
                      <span class="goal-check" role="img" aria-label={tr(lang, ui.goalMetShort)}>
                        ✓{' '}
                      </span>
                    )}
                    {num(lang, d.words)}
                  </span>
                </div>
                <p class="day-texts">
                  {d.texts.map((x, i) => (
                    <>
                      {i > 0 && ', '}
                      <a href={`${textHref}${x.id}/`} lang="et">
                        {titleOf(x.id)}
                      </a>
                      {x.again && (
                        <span class="muted">
                          {' '}
                          (<T m={ui.again} />)
                        </span>
                      )}
                    </>
                  ))}
                </p>
              </li>
            ))}
          </ol>
          {anyMet && (
            <p class="hint">
              <T m={ui.goalLegend} />
            </p>
          )}
          {!allDays && days.length > RECENT_DAYS && (
            <button type="button" class="link-btn" onClick={() => setAllDays(true)}>
              <T m={ui.showAllDays} a={[days.length]} />
            </button>
          )}
        </section>
      )}
    </div>
  );
}
