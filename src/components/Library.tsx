// The library (DESIGN.md 9.4): "Read next" and "Continue the series" on top, filters by Aste, format,
// topic, series, unread and reviewed, and the texts grouped by Aste. On a series page the same list shows
// one series in episode order without filters.
import { useEffect, useMemo, useState } from 'preact/hooks';
import type { TextCard } from '../lib/content';
import { FORMAT, num, tr, ui, wordsN, type Msg } from '../lib/i18n';
import { subscribe, summarise, type Summary } from '../lib/state';
import T, { useLang } from './T';

interface Props {
  cards: TextCard[];
  /** Topic id → label per interface language. */
  topicLabels: Record<string, Msg>;
  /** Set on a series page: one series, episode order, no filters or recommendations. */
  series?: string;
  /** The Progress page, linked from the words read. */
  progressHref?: string;
}

const READ_NEXT_SHARE = 0.8;

export default function Library({ cards, topicLabels, series, progressHref }: Props) {
  const lang = useLang();
  const [state, setState] = useState<Summary | null>(null);
  const [aste, setAste] = useState<string>('all');
  const [format, setFormat] = useState<string>('all');
  const [topic, setTopic] = useState<string>('all');
  const [seriesFilter, setSeriesFilter] = useState<string>('all');
  const [unread, setUnread] = useState(false);
  const [reviewed, setReviewed] = useState(false);

  useEffect(() => {
    const load = () => setState(summarise());
    load();
    return subscribe(load);
  }, []);

  const reads = (id: string) => state?.texts[id]?.reads.length ?? 0;
  const astes = useMemo(() => [...new Set(cards.map((c) => c.aste))].sort((a, b) => a - b), [cards]);
  const topicName = (id: string) => (topicLabels[id] ? tr(lang, topicLabels[id]) : id);
  const topicIds = useMemo(
    () => [...new Set(cards.flatMap((c) => c.topics))].sort((a, b) => topicName(a).localeCompare(topicName(b), lang)),
    [cards, lang],
  );
  const seriesIds = useMemo(() => [...new Map(cards.filter((c) => c.series).map((c) => [c.series!.id, c.series!.title]))], [cards]);
  const formats = useMemo(() => [...new Set(cards.map((c) => c.format))], [cards]);

  // Continue the series: the first unread episode of every series the reader has started.
  const continueSeries = useMemo(() => {
    if (!state || series) return [];
    const out: TextCard[] = [];
    for (const [id] of seriesIds) {
      const eps = cards.filter((c) => c.series?.id === id).sort((a, b) => a.series!.episode - b.series!.episode);
      if (eps.some((c) => reads(c.id) > 0)) {
        const next = eps.find((c) => reads(c.id) === 0);
        if (next) out.push(next);
      }
    }
    return out;
  }, [state, cards]);

  // Read next: unread texts of the lowest Aste in which fewer than 80% of the texts are read
  // (DESIGN.md 7.4). A series gives at most its first unread episode, and none when
  // "Continue the series" already shows it, so the list mixes formats and topics.
  const readNext = useMemo(() => {
    if (!state || series) return [];
    for (const a of astes) {
      const inAste = cards.filter((c) => c.aste === a);
      const done = inAste.filter((c) => reads(c.id) > 0).length;
      if (done >= READ_NEXT_SHARE * inAste.length) continue;
      const seen = new Set(continueSeries.map((c) => c.series!.id));
      const out: TextCard[] = [];
      for (const c of inAste) {
        if (reads(c.id) > 0) continue;
        if (c.series) {
          if (seen.has(c.series.id)) continue;
          seen.add(c.series.id);
        }
        out.push(c);
        if (out.length === 3) break;
      }
      return out;
    }
    return [];
  }, [state, cards, continueSeries]);

  const visible = cards.filter(
    (c) =>
      (aste === 'all' || c.aste === Number(aste)) &&
      (format === 'all' || c.format === format) &&
      (topic === 'all' || c.topics.includes(topic)) &&
      (seriesFilter === 'all' || c.series?.id === seriesFilter) &&
      (!unread || reads(c.id) === 0) &&
      (!reviewed || c.reviewed),
  );

  const groups = series
    ? [{ title: '', items: [...visible].sort((a, b) => a.series!.episode - b.series!.episode) }]
    : astes.map((a) => ({ title: `Aste ${a}`, items: visible.filter((c) => c.aste === a) })).filter((g) => g.items.length > 0);

  const item = (c: TextCard, showSeries = true) => {
    const n = reads(c.id);
    return (
      <li class={n > 0 ? 'is-read' : undefined}>
        <a href={c.href} lang="et">
          {c.title}
        </a>
        <span class="meta">
          <span>
            <T m={FORMAT[c.format]} /> · Aste {c.aste} · <T m={wordsN} a={[c.words]} />
            {showSeries && c.series && (
              <>
                {' · '}
                <span lang="et">{c.series.title}</span> {c.series.episode}
              </>
            )}
          </span>
          {c.reviewed && (
            <span class="badge badge-reviewed" lang="et" title={tr(lang, ui.checkedTitle)}>
              Kontrollitud
            </span>
          )}
          {n > 0 && (
            <span class="badge badge-read">
              <T m={ui.readBadge} a={[n]} />
            </span>
          )}
        </span>
      </li>
    );
  };

  return (
    <div class="library">
      {(readNext.length > 0 || continueSeries.length > 0) && (
        <div class="next">
          {continueSeries.length > 0 && (
            <section>
              <h2>
                <T m={ui.continueSeries} />
              </h2>
              <ul class="text-list">{continueSeries.map((c) => item(c))}</ul>
            </section>
          )}
          {readNext.length > 0 && (
            <section>
              <h2>
                <T m={ui.readNext} />
              </h2>
              <ul class="text-list">{readNext.map((c) => item(c))}</ul>
            </section>
          )}
        </div>
      )}

      {!series && (
        <form class="filters" aria-label={tr(lang, ui.filters)} onSubmit={(e) => e.preventDefault()}>
          <label>
            <span>Aste</span>
            <select value={aste} onChange={(e) => setAste(e.currentTarget.value)}>
              <option value="all">{tr(lang, ui.all)}</option>
              {astes.map((a) => (
                <option value={String(a)}>{a}</option>
              ))}
            </select>
          </label>
          <label>
            <span>
              <T m={ui.format} />
            </span>
            <select value={format} onChange={(e) => setFormat(e.currentTarget.value)}>
              <option value="all">{tr(lang, ui.all)}</option>
              {formats.map((f) => (
                <option value={f}>{tr(lang, FORMAT[f])}</option>
              ))}
            </select>
          </label>
          <label>
            <span>
              <T m={ui.topic} />
            </span>
            <select value={topic} onChange={(e) => setTopic(e.currentTarget.value)}>
              <option value="all">{tr(lang, ui.all)}</option>
              {topicIds.map((t) => (
                <option value={t}>{topicName(t)}</option>
              ))}
            </select>
          </label>
          {seriesIds.length > 0 && (
            <label>
              <span>
                <T m={ui.series} />
              </span>
              <select value={seriesFilter} onChange={(e) => setSeriesFilter(e.currentTarget.value)}>
                <option value="all">{tr(lang, ui.all)}</option>
                {seriesIds.map(([id, title]) => (
                  <option value={id} lang="et">
                    {title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label class="check">
            <input type="checkbox" checked={unread} onChange={(e) => setUnread(e.currentTarget.checked)} /> <T m={ui.unread} />
          </label>
          <label class="check">
            <input type="checkbox" checked={reviewed} onChange={(e) => setReviewed(e.currentTarget.checked)} />{' '}
            <T m={ui.reviewedFilter} />
          </label>
        </form>
      )}

      {groups.map((g) => (
        <section>
          {g.title && <h2>{g.title}</h2>}
          <ul class="text-list">{g.items.map((c) => item(c, !series))}</ul>
        </section>
      ))}
      {visible.length === 0 && (
        <p class="empty">
          <T m={ui.noMatch} />
        </p>
      )}
      {state && !series && (
        <p class="words-read">
          <T m={ui.wordsRead} />: <strong>{num(lang, state.wordsRead)}</strong>
          {progressHref && (
            <>
              {' · '}
              <a href={progressHref}>
                <T m={ui.progress} /> →
              </a>
            </>
          )}
        </p>
      )}
    </div>
  );
}
