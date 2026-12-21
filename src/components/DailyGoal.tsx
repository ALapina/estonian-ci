// The daily goal (DESIGN.md 7.5): a bar of today's words read against the reader's goal in words, on top of
// the Library and the Progress page, a one-line version on the text page, and the picker that sets the goal
// (here behind "change" and in Settings). The goal is an event in the log, last one wins, so export and
// import carry it between devices. Today's words follow DESIGN.md 7.1: each text counts at most once a day.
// The day is the local calendar day; the bar starts again at midnight, also in a page left open overnight.
import { useEffect, useRef, useState } from 'preact/hooks';
import { num, tr, ui, wordsN } from '../lib/i18n';
import {
  GOAL_MAX,
  GOAL_MIN,
  GOAL_PRESETS,
  record,
  subscribe,
  summarise,
  today,
  wordsOn,
  type Summary,
} from '../lib/state';
import Meter from './Meter';
import T, { useLang } from './T';

/** Words a minute behind the preset hints: an A2 reader reads 60-100, our audio runs at 102-136 (DESIGN.md 7.5). */
const WORDS_PER_MINUTE = 100;

/**
 * Today's local day. It moves on at midnight even in a page left open; a sleeping phone may miss the timer,
 * so it is also checked whenever the page comes back to the front.
 */
export function useToday(): string {
  const [day, setDay] = useState(today);
  useEffect(() => {
    let timer = 0;
    const update = () => {
      setDay(today());
      window.clearTimeout(timer);
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
      timer = window.setTimeout(update, midnight.getTime() - now.getTime());
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') update();
    };
    update();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', update);
    };
  }, []);
  return day;
}

/** The reader's summary, kept in step with the log on this page and in other tabs; null before hydration. */
function useSummary(): Summary | null {
  const [state, setState] = useState<Summary | null>(null);
  useEffect(() => {
    const load = () => setState(summarise());
    load();
    return subscribe(load);
  }, []);
  return state;
}

const setGoal = (words: number) => {
  if (summarise().goal !== words) record({ type: 'goal', words });
};

interface PickerProps {
  /** Name of the radio group, unique on the page. */
  name: string;
  /** Id of the heading that labels the group. */
  labelledBy: string;
  goal: number;
}

/** The presets, the reader's own number and "no goal". A choice is saved at once; an own number on Save. */
export function GoalPicker({ name, labelledBy, goal }: PickerProps) {
  const lang = useLang();
  const isPreset = GOAL_PRESETS.includes(goal);
  // The own-number field is open while the reader types one, or while the goal is not a preset.
  const [own, setOwn] = useState(false);
  const [draft, setDraft] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [saved, setSaved] = useState(false);
  const ownChecked = own || (goal > 0 && !isPreset);

  useEffect(() => {
    if (!own) setDraft(goal > 0 ? String(goal) : String(GOAL_PRESETS[0]));
  }, [goal, own]);

  const pick = (words: number) => {
    setOwn(false);
    setInvalid(false);
    setSaved(false);
    setGoal(words);
  };

  const save = (e: Event) => {
    e.preventDefault();
    const n = Number(draft.trim());
    if (!Number.isInteger(n) || n < GOAL_MIN || n > GOAL_MAX) {
      setInvalid(true);
      setSaved(false);
      return;
    }
    setInvalid(false);
    setOwn(false);
    setSaved(true);
    setGoal(n);
  };

  const hint = (words: number, i: number) =>
    i === 0 ? <T m={ui.goalOneText} /> : <T m={ui.goalMinutes} a={[Math.round(words / WORDS_PER_MINUTE)]} />;

  return (
    <div class="goal-picker">
      <div class="choice-row" role="radiogroup" aria-labelledby={labelledBy}>
        {GOAL_PRESETS.map((w, i) => (
          <label class="choice">
            <input type="radio" name={name} value={String(w)} checked={!own && goal === w} onChange={() => pick(w)} />{' '}
            <T m={wordsN} a={[w]} />{' '}
            <span class="muted">· {hint(w, i)}</span>
          </label>
        ))}
        <label class="choice">
          <input
            type="radio"
            name={name}
            value="own"
            checked={ownChecked}
            onChange={() => {
              setOwn(true);
              setDraft(goal > 0 ? String(goal) : String(GOAL_PRESETS[0]));
            }}
          />{' '}
          <T m={ui.goalOwn} />
        </label>
        <label class="choice">
          <input type="radio" name={name} value="0" checked={!own && goal === 0} onChange={() => pick(0)} /> <T m={ui.goalOff} />
        </label>
      </div>
      {ownChecked && (
        <form class="goal-own" onSubmit={save} noValidate>
          <label>
            <span>
              <T m={ui.goalWords} />
            </span>{' '}
            <input
              class="select goal-input"
              type="number"
              inputMode="numeric"
              min={GOAL_MIN}
              max={GOAL_MAX}
              step={10}
              value={draft}
              aria-invalid={invalid}
              onInput={(e) => {
                setOwn(true);
                setSaved(false);
                setDraft(e.currentTarget.value);
              }}
            />
          </label>
          <button type="submit" class="btn">
            <T m={ui.goalSave} />
          </button>
          {saved && (
            <p class="note ok" role="status">
              <T m={ui.goalSaved} />
            </p>
          )}
          {invalid && (
            <p class="note error" role="alert">
              <T m={ui.goalRange} a={[num(lang, GOAL_MIN), num(lang, GOAL_MAX)]} />
            </p>
          )}
        </form>
      )}
    </div>
  );
}

interface Props {
  /** Library: nothing at all when the goal is off. Progress: a line to set one. */
  place: 'library' | 'progress';
}

/** The bar: today's words against the goal, a quiet tick when it is reached, and "change". */
export default function DailyGoal({ place }: Props) {
  const lang = useLang();
  const state = useSummary();
  const day = useToday();
  const [editing, setEditing] = useState(false);
  const headingId = `goal-h-${place}`;
  // "Done" returns focus, and the view, to the button that opened the picker, once the picker is gone.
  const opener = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (editing || !refocus.current) return;
    refocus.current = false;
    opener.current?.focus();
  }, [editing]);
  const close = () => {
    refocus.current = true;
    setEditing(false);
  };

  // Before hydration the bar keeps its place, invisible, so the library does not jump when it appears.
  if (!state)
    return (
      <section class="goal is-pending" aria-hidden="true">
        <div class="goal-head">
          <span class="goal-title">
            <T m={ui.dailyGoal} />
          </span>
        </div>
        <Meter value={0} max={1} kind="goal" />
        <p class="goal-foot">&nbsp;</p>
      </section>
    );

  const goal = state.goal;
  const picker = editing && (
    <div class="goal-edit">
      <GoalPicker name={`goal-${place}`} labelledBy={headingId} goal={goal} />
      <p class="hint">
        <T m={ui.goalNote} />
      </p>
      <button type="button" class="btn" onClick={close}>
        <T m={ui.goalClose} />
      </button>
    </div>
  );

  if (goal === 0) {
    if (place === 'library' && !editing) return null;
    return (
      <section class="goal is-off" aria-labelledby={headingId}>
        <div class="goal-head">
          <h2 id={headingId} class="goal-title">
            <T m={ui.dailyGoal} />
          </h2>
          {!editing && (
            <span>
              <span class="muted">
                <T m={ui.goalIsOff} />
              </span>{' '}
              <button type="button" class="link-btn" ref={opener} onClick={() => setEditing(true)}>
                <T m={ui.goalSet} />
              </button>
            </span>
          )}
        </div>
        {picker}
      </section>
    );
  }

  const words = wordsOn(state, day);
  const met = words >= goal;
  return (
    <section class={`goal${met ? ' is-met' : ''}`} aria-labelledby={headingId}>
      <div class="goal-head">
        <h2 id={headingId} class="goal-title">
          <T m={ui.dailyGoal} />
        </h2>
        <span class="goal-figure">
          <T m={ui.goalOf} a={[words, goal]} />
        </span>
      </div>
      <Meter value={words} max={goal} kind="goal" />
      <p class="goal-foot">
        {met && (
          <span class="goal-met">
            <span aria-hidden="true">✓ </span>
            <T m={ui.goalMet} />
          </span>
        )}
        <button
          type="button"
          class="link-btn"
          ref={opener}
          aria-expanded={editing}
          aria-label={`${tr(lang, ui.dailyGoal)}: ${tr(lang, ui.goalChange)}`}
          onClick={() => setEditing(!editing)}
        >
          <T m={ui.goalChange} />
        </button>
      </p>
      {picker}
    </section>
  );
}

/** One line on the text page under "Mark as read": today's words against the goal. Nothing when it is off. */
export function GoalLine() {
  const state = useSummary();
  const day = useToday();
  if (!state || state.goal === 0) return null;
  const words = wordsOn(state, day);
  const met = words >= state.goal;
  return (
    <p class={`goal-line${met ? ' is-met' : ''}`}>
      <T m={ui.today} />: <T m={ui.goalOf} a={[words, state.goal]} />
      {met && (
        <>
          {' · '}
          <span class="goal-met">
            <span aria-hidden="true">✓ </span>
            <T m={ui.goalMet} />
          </span>
        </>
      )}
    </p>
  );
}
