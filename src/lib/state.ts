/**
 * Reader state in the browser as an event log (DESIGN.md 9.6).
 *
 * Every action is an event with a unique id: "text read", "text rated", "question answered", "speed
 * changed". Read marks, reread counts, words read, ratings and answers are computed from the log, so
 * an import (phase 1) merges two logs by event id and never overwrites anything.
 *
 * The origin alapina.github.io is shared with the predecessor, so the localStorage key carries the
 * project name. Every read and write is wrapped in try/catch: without storage the site still works and
 * marks last until the page closes. A version bump adds a migration in `migrate` and never wipes data.
 */

export const STORAGE_KEY = 'estonian-ci';
const VERSION = 1;

export type Rating = 'easy' | 'fine' | 'hard';
export const RATINGS: Rating[] = ['easy', 'fine', 'hard'];
export const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

interface EventBase {
  /** Unique id: device id, time and a counter, so merged logs drop duplicates. */
  id: string;
  /** ISO date-time. */
  at: string;
}

export type ReaderEvent =
  | (EventBase & { type: 'read'; text: string; words: number })
  | (EventBase & { type: 'undo'; event: string })
  | (EventBase & { type: 'rate'; text: string; rating: Rating | null })
  | (EventBase & { type: 'answer'; text: string; question: number; option: number | null })
  | (EventBase & { type: 'speed'; speed: number });

/** An event as the callers create it, before it gets an id and a time. */
export type NewEvent = ReaderEvent extends infer E ? (E extends ReaderEvent ? Omit<E, 'id' | 'at'> : never) : never;

interface Stored {
  version: typeof VERSION;
  /** Random id of this browser's storage, part of every event id. */
  device: string;
  events: ReaderEvent[];
}

const CHANGE_EVENT = 'estonian-ci-state-change';

// Kept in memory so marks survive within the page when storage throws.
let memory: Stored | null = null;
let counter = 0;

const randomId = () => Math.random().toString(36).slice(2, 10);

function isEvent(x: unknown): x is ReaderEvent {
  if (!x || typeof x !== 'object') return false;
  const e = x as Record<string, unknown>;
  if (typeof e.id !== 'string' || typeof e.at !== 'string' || typeof e.type !== 'string') return false;
  switch (e.type) {
    case 'read':
      return typeof e.text === 'string' && typeof e.words === 'number';
    case 'undo':
      return typeof e.event === 'string';
    case 'rate':
      return typeof e.text === 'string' && (e.rating === null || RATINGS.includes(e.rating as Rating));
    case 'answer':
      return typeof e.text === 'string' && typeof e.question === 'number' && (e.option === null || typeof e.option === 'number');
    case 'speed':
      return typeof e.speed === 'number' && SPEEDS.includes(e.speed);
    default:
      // An event type from a newer build: kept, ignored by this one.
      return true;
  }
}

function migrate(raw: unknown): Stored {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<Stored>;
  // Version 1 is the first one. Later versions add their steps here, in order.
  const events = Array.isArray(obj.events) ? obj.events.filter(isEvent) : [];
  return { version: VERSION, device: typeof obj.device === 'string' ? obj.device : randomId(), events };
}

function load(): Stored {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) memory = migrate(JSON.parse(raw));
  } catch {
    // Storage blocked or the JSON is broken: fall back to memory and never overwrite what is stored.
  }
  memory ??= migrate(null);
  return memory;
}

function save(state: Stored): void {
  memory = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the mark lives until the page closes.
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

/** Appends an event and returns it. */
export function record(event: NewEvent): ReaderEvent {
  const state = load();
  const full = { ...event, id: `${state.device}-${Date.now().toString(36)}-${(counter++).toString(36)}`, at: new Date().toISOString() } as ReaderEvent;
  save({ ...state, events: [...state.events, full] });
  return full;
}

export function events(): ReaderEvent[] {
  return load().events;
}

/** Calls `listener` when state changes on this page or in another tab. Returns the unsubscribe function. */
export function subscribe(listener: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener('storage', onStorage);
  };
}

// Derived state -------------------------------------------------------------------------------------

/** Events without the ones an undo event cancelled. */
function effective(list: ReaderEvent[]): ReaderEvent[] {
  const undone = new Set(list.filter((e) => e.type === 'undo').map((e) => (e as { event: string }).event));
  return list.filter((e) => e.type !== 'undo' && !undone.has(e.id));
}

export interface TextProgress {
  /** Read events, oldest first. */
  reads: { id: string; at: string; words: number }[];
  rating: Rating | null;
  /** Chosen option per question index. */
  answers: Record<number, number | null>;
}

export interface Summary {
  texts: Record<string, TextProgress>;
  speed: number;
  wordsRead: number;
}

/** Local calendar day of an ISO time, so "once a day" follows the reader's clock. */
export const dayOf = (iso: string): string => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function summarise(list: ReaderEvent[] = events()): Summary {
  const texts: Record<string, TextProgress> = {};
  const of = (id: string) => (texts[id] ??= { reads: [], rating: null, answers: {} });
  let speed = 1;
  let wordsRead = 0;
  for (const e of [...effective(list)].sort((a, b) => a.at.localeCompare(b.at))) {
    if (e.type === 'read') {
      of(e.text).reads.push({ id: e.id, at: e.at, words: e.words });
      wordsRead += e.words;
    } else if (e.type === 'rate') of(e.text).rating = e.rating;
    else if (e.type === 'answer') of(e.text).answers[e.question] = e.option;
    else if (e.type === 'speed') speed = e.speed;
  }
  return { texts, speed, wordsRead };
}

/** DESIGN.md 7.1: "Read again" counts at most once a day per text. */
export function readToday(p: TextProgress | undefined): boolean {
  const today = dayOf(new Date().toISOString());
  return !!p?.reads.some((r) => dayOf(r.at) === today);
}
