/**
 * Reader state in the browser as an event log (DESIGN.md 9.6).
 *
 * Every action is an event with a unique id: "text read", "text rated", "question answered", "speed
 * changed", "language changed", "daily goal changed". Read marks, reread counts, words read, ratings,
 * answers and settings are computed from the log, so an import merges two logs by event id and never
 * overwrites anything.
 *
 * The origin alapina.github.io is shared with the predecessor, so the localStorage key carries the
 * project name. Every read and write is wrapped in try/catch: without storage the site still works and
 * marks last until the page closes. A version bump adds a migration in `migrate` and never wipes data.
 *
 * Export writes the whole log; import merges a log into this one by event id (DESIGN.md 9.6). The time of
 * the last export is kept per browser, outside the log, for the backup reminder.
 */

import { isLang, LANG_KEY, type Lang } from './i18n';

export const STORAGE_KEY = 'estonian-ci';
const VERSION = 1;
/** Name of the app in an export file, so an import can refuse another site's file. */
const APP = 'estonian-ci';

export type Rating = 'easy' | 'fine' | 'hard';
export const RATINGS: Rating[] = ['easy', 'fine', 'hard'];
export const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

/**
 * The daily goal in words (DESIGN.md 7.5). 100 words is any one text of the library; the presets are about
 * 5, 15 and 30 minutes at 100 words a minute. 0 means no goal.
 */
export const DEFAULT_GOAL = 100;
export const GOAL_PRESETS = [100, 500, 1500, 3000];
export const GOAL_MIN = 10;
export const GOAL_MAX = 20_000;
/** What a goal event may hold: 0 (off) or a whole number of words up to a generous ceiling. */
const isGoal = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= 100_000;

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
  | (EventBase & { type: 'speed'; speed: number })
  | (EventBase & { type: 'lang'; lang: Lang })
  | (EventBase & { type: 'goal'; words: number });

/** An event as the callers create it, before it gets an id and a time. */
export type NewEvent = ReaderEvent extends infer E ? (E extends ReaderEvent ? Omit<E, 'id' | 'at'> : never) : never;

interface Stored {
  version: typeof VERSION;
  /** Random id of this browser's storage, part of every event id. */
  device: string;
  events: ReaderEvent[];
  /** ISO time of the last export from this browser; not an event, so it never travels to another device. */
  exported?: string;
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
    case 'lang':
      return isLang(e.lang);
    case 'goal':
      return isGoal(e.words);
    default:
      // An event type from a newer build: kept, ignored by this one.
      return true;
  }
}

function migrate(raw: unknown): Stored {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<Stored>;
  // Version 1 is the first one. Later versions add their steps here, in order.
  const events = Array.isArray(obj.events) ? obj.events.filter(isEvent) : [];
  const out: Stored = { version: VERSION, device: typeof obj.device === 'string' ? obj.device : randomId(), events };
  if (typeof obj.exported === 'string') out.exported = obj.exported;
  return out;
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
    // The head script reads the language before the page is drawn, without parsing the whole log.
    const lang = lastLang(state.events);
    if (lang && window.localStorage.getItem(LANG_KEY) !== lang) window.localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Private mode or full storage: the mark lives until the page closes.
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

function lastLang(list: ReaderEvent[]): Lang | null {
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i]!;
    if (e.type === 'lang') return e.lang;
  }
  return null;
}

/** False when the browser refuses storage (some private modes): progress then lasts until the page closes. */
export function storageWorks(): boolean {
  try {
    const probe = `${STORAGE_KEY}-probe`;
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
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

export interface Read {
  /** The read event that counts. */
  id: string;
  at: string;
  words: number;
  /** Every read event of this text on the same day, this one first: two merged devices may both hold one. */
  ids: string[];
}

export interface TextProgress {
  /** Reads that count, oldest first: at most one per text and day (DESIGN.md 7.1). */
  reads: Read[];
  rating: Rating | null;
  /** Chosen option per question index. */
  answers: Record<number, number | null>;
}

export interface Summary {
  texts: Record<string, TextProgress>;
  speed: number;
  /** The interface language the reader chose, or null for the default. */
  lang: Lang | null;
  wordsRead: number;
  /** The daily goal in words now; 0 when the reader turned it off. */
  goal: number;
  /** Every change of the goal, oldest first, so a past day is judged by the goal of that day. */
  goals: { at: string; words: number }[];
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
  let lang: Lang | null = null;
  let wordsRead = 0;
  const goals: Summary['goals'] = [];
  for (const e of [...effective(list)].sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id))) {
    if (e.type === 'read') {
      // After a merge two devices may each have counted the same text on the same day: only the first counts.
      const reads = of(e.text).reads;
      const same = reads.find((r) => dayOf(r.at) === dayOf(e.at));
      if (same) same.ids.push(e.id);
      else {
        reads.push({ id: e.id, at: e.at, words: e.words, ids: [e.id] });
        wordsRead += e.words;
      }
    } else if (e.type === 'rate') of(e.text).rating = e.rating;
    else if (e.type === 'answer') of(e.text).answers[e.question] = e.option;
    else if (e.type === 'speed') speed = e.speed;
    else if (e.type === 'lang') lang = e.lang;
    else if (e.type === 'goal') goals.push({ at: e.at, words: e.words });
  }
  return { texts, speed, lang, wordsRead, goal: goals.at(-1)?.words ?? DEFAULT_GOAL, goals };
}

/** DESIGN.md 7.1: "Read again" counts at most once a day per text. */
export function readToday(p: TextProgress | undefined): boolean {
  const today = dayOf(new Date().toISOString());
  return !!p?.reads.some((r) => dayOf(r.at) === today);
}

/** The local day of now, YYYY-MM-DD. */
export const today = (): string => dayOf(new Date().toISOString());

/** Words read on a local day, by the rule of DESIGN.md 7.1: each text counts at most once that day. */
export function wordsOn(summary: Summary, day: string): number {
  let words = 0;
  for (const p of Object.values(summary.texts)) for (const r of p.reads) if (dayOf(r.at) === day) words += r.words;
  return words;
}

/** The daily goal that held on a local day: the last change made by the end of that day (DESIGN.md 7.5). */
export function goalOn(summary: Summary, day: string): number {
  let goal = DEFAULT_GOAL;
  for (const g of summary.goals) {
    if (dayOf(g.at) > day) break;
    goal = g.words;
  }
  return goal;
}

// Export, import and the backup reminder (DESIGN.md 9.6) --------------------------------------------

/** The whole log as the text of an export file. */
export function exportText(): string {
  const { events: list } = load();
  return JSON.stringify({ app: APP, version: VERSION, exported: new Date().toISOString(), events: list });
}

/** Records that the reader exported the log from this browser, which resets the backup reminder. */
export function markExported(): void {
  save({ ...load(), exported: new Date().toISOString() });
}

export function lastExport(): string | null {
  return load().exported ?? null;
}

export type ImportResult =
  | { ok: true; added: number; duplicates: number; skipped: number }
  | { ok: false; reason: 'broken' | 'foreign' };

/**
 * Merges two logs: every event of `incoming` whose id `local` lacks is added; nothing is changed or removed.
 * Pure, so it can be tested on its own. The result is in time order.
 */
export function mergeEvents(
  local: ReaderEvent[],
  incoming: unknown[],
): { events: ReaderEvent[]; added: number; duplicates: number; skipped: number } {
  const ids = new Set(local.map((e) => e.id));
  const fresh: ReaderEvent[] = [];
  let duplicates = 0;
  let skipped = 0;
  for (const x of incoming) {
    if (!isEvent(x)) skipped++;
    else if (ids.has(x.id)) duplicates++;
    else {
      ids.add(x.id);
      fresh.push(x);
    }
  }
  const events = [...local, ...fresh].sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
  return { events, added: fresh.length, duplicates, skipped };
}

/** Reads an export (or the stored object, or a bare list of events) and merges it into the local log. */
export function importText(text: string): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(text.trim());
  } catch {
    return { ok: false, reason: 'broken' };
  }
  let incoming: unknown;
  if (Array.isArray(data)) incoming = data;
  else if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if ('app' in obj && obj.app !== APP) return { ok: false, reason: 'foreign' };
    incoming = obj.events;
  }
  if (!Array.isArray(incoming)) return { ok: false, reason: 'broken' };
  const state = load();
  const merged = mergeEvents(state.events, incoming);
  // Nothing but unreadable entries: not a log of this site.
  if (merged.skipped > 0 && merged.added === 0 && merged.duplicates === 0) return { ok: false, reason: 'broken' };
  if (merged.added > 0) save({ ...state, events: merged.events });
  return { ok: true, added: merged.added, duplicates: merged.duplicates, skipped: merged.skipped };
}

export const BACKUP_DAYS = 14;
const PROGRESS_TYPES = new Set(['read', 'undo', 'rate', 'answer']);

/**
 * The backup reminder (DESIGN.md 9.6): due when this browser holds progress made here that no export
 * contains yet, and the last export, or else the oldest such event, is more than 14 days old. Settings
 * changes do not count, and neither do imported events, which already live in a file.
 */
export function backupDue(now = Date.now()): boolean {
  const state = load();
  const own = state.events.filter(
    (e) => PROGRESS_TYPES.has(e.type) && e.id.startsWith(`${state.device}-`) && (!state.exported || e.at > state.exported),
  );
  if (own.length === 0) return false;
  const since = state.exported ?? own.reduce((min, e) => (e.at < min ? e.at : min), own[0]!.at);
  return now - Date.parse(since) > BACKUP_DAYS * 86_400_000;
}
