// A single ratio against a whole: a track and a fill, optionally a guide mark. The figure sits beside it in
// text, so the meter itself is hidden from screen readers. Used on Progress and by the daily goal.

export default function Meter({ value, max, kind, mark }: { value: number; max: number; kind: string; mark?: number }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <span class={`meter meter-${kind}`} aria-hidden="true">
      {pct > 0 && <span class="meter-fill" style={{ width: `${Math.max(pct, 1.5)}%` }} />}
      {mark !== undefined && <span class="meter-mark" style={{ left: `${mark * 100}%` }} />}
    </span>
  );
}
