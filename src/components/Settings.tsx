// Settings (DESIGN.md 7.5, 9.4, 9.5, 9.6): the interface language, the audio speed, the daily goal, and export
// and import of the reader's event log. Export saves a file (the share sheet on phones: AirDrop, Telegram, Files; a download
// elsewhere) or copies the log as text; import takes a file or pasted text and merges it by event id, so
// nothing is overwritten and a phone and a computer can be synced in either direction.
import { useEffect, useRef, useState } from 'preact/hooks';
import { applyLang, currentLang, LANG_NAMES, LANGS, LOCALES, num, ui, type Lang } from '../lib/i18n';
import {
  dayOf,
  DEFAULT_GOAL,
  exportText,
  importText,
  lastExport,
  markExported,
  record,
  SPEEDS,
  storageWorks,
  subscribe,
  summarise,
  type ImportResult,
} from '../lib/state';
import { GoalPicker } from './DailyGoal';
import { speedLabel } from './Player';
import T, { useLang } from './T';

/** Larger than years of reading; a guard against picking the wrong file. */
const MAX_IMPORT_BYTES = 10 * 1024 * 1024;

type Note =
  | { kind: 'exported' }
  | { kind: 'copied' }
  | { kind: 'copy-fallback'; text: string }
  | { kind: 'imported'; result: ImportResult & { ok: true }; words: number }
  | { kind: 'import-error'; reason: 'broken' | 'foreign' | 'too-big' };

/** Phones and tablets get the share sheet; computers get a download. */
function shareSheet(file: File): boolean {
  return typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches;
}

const exportFile = () => new File([exportText()], `estonian-ci-${dayOf(new Date().toISOString())}.json`, { type: 'application/json' });

interface Props {
  /** The speed setting shows only while some text has audio (DESIGN.md 8). */
  hasAudio: boolean;
}

export default function Settings({ hasAudio }: Props) {
  const lang = useLang();
  const [ready, setReady] = useState(false);
  const [chosen, setChosen] = useState<Lang>('en');
  const [speed, setSpeed] = useState(1);
  const [goal, setGoal] = useState(DEFAULT_GOAL);
  const [exported, setExported] = useState<string | null>(null);
  const [canShare, setCanShare] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const [exportNote, setExportNote] = useState<Note | null>(null);
  const [importNote, setImportNote] = useState<Note | null>(null);
  const [pasted, setPasted] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = () => {
      const s = summarise();
      setSpeed(s.speed);
      setGoal(s.goal);
      setExported(lastExport());
    };
    load();
    setChosen(currentLang());
    setCanShare(shareSheet(new File(['{}'], 'probe.json', { type: 'application/json' })));
    setStorageOk(storageWorks());
    setReady(true);
    return subscribe(load);
  }, []);

  const pickLang = (l: Lang) => {
    setChosen(l);
    if (summarise().lang !== l) record({ type: 'lang', lang: l });
    applyLang(l);
  };

  const pickSpeed = (s: number) => {
    setSpeed(s);
    if (s !== summarise().speed) record({ type: 'speed', speed: s });
  };

  const saveFile = async () => {
    const file = exportFile();
    if (canShare) {
      try {
        await navigator.share({ files: [file], title: file.name });
      } catch {
        // Cancelled, or the share sheet failed: nothing was exported.
        return;
      }
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file);
      a.download = file.name;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
    }
    markExported();
    setExportNote({ kind: 'exported' });
  };

  const copyText = async () => {
    const text = exportText();
    try {
      await navigator.clipboard.writeText(text);
      markExported();
      setExportNote({ kind: 'copied' });
    } catch {
      // No clipboard (an old browser or an insecure page): show the text to copy by hand.
      setExportNote({ kind: 'copy-fallback', text });
    }
  };

  const runImport = (text: string) => {
    const result = importText(text);
    if (!result.ok) {
      setImportNote({ kind: 'import-error', reason: result.reason });
      return;
    }
    // A newer language choice may have arrived with the log.
    const s = summarise();
    if (s.lang) {
      applyLang(s.lang);
      setChosen(s.lang);
    }
    setImportNote({ kind: 'imported', result, words: s.wordsRead });
    setPasted('');
  };

  const importFile = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setImportNote({ kind: 'import-error', reason: 'too-big' });
      return;
    }
    runImport(await file.text());
  };

  const dateOf = (iso: string) => new Date(iso).toLocaleString(LOCALES[lang], { dateStyle: 'long', timeStyle: 'short' });

  return (
    <div class="settings">
      {ready && !storageOk && (
        <p class="warning" role="status">
          <T m={ui.storageOff} />
        </p>
      )}

      <section aria-labelledby="lang-h">
        <h2 id="lang-h">
          <T m={ui.language} />
        </h2>
        <div class="choice-row" role="radiogroup" aria-labelledby="lang-h">
          {LANGS.map((l) => (
            <label class="choice" lang={l}>
              <input type="radio" name="lang" value={l} checked={chosen === l} onChange={() => pickLang(l)} /> {LANG_NAMES[l]}
            </label>
          ))}
        </div>
        <p class="hint">
          <T m={ui.languageNote} />
        </p>
      </section>

      {hasAudio && (
        <section aria-labelledby="speed-h">
          <h2 id="speed-h">
            <T m={ui.audioSpeed} />
          </h2>
          <select class="select" aria-labelledby="speed-h" value={String(speed)} onChange={(e) => pickSpeed(Number(e.currentTarget.value))}>
            {SPEEDS.map((s) => (
              <option value={String(s)}>{speedLabel(lang, s)}</option>
            ))}
          </select>
        </section>
      )}

      <section id="goal" aria-labelledby="goal-h">
        <h2 id="goal-h">
          <T m={ui.dailyGoal} />
        </h2>
        <GoalPicker name="goal" labelledBy="goal-h" goal={goal} />
        <p class="hint">
          <T m={ui.goalNote} />
        </p>
      </section>

      <section id="backup" aria-labelledby="backup-h">
        <h2 id="backup-h">
          <T m={ui.backup} />
        </h2>
        <p>
          <T m={ui.backupLead} />
        </p>
        <p class="hint">
          <T m={ui.iphoneNote} />
        </p>

        <h3>
          <T m={ui.exportH} />
        </h3>
        <div class="button-row">
          <button type="button" class="btn" onClick={saveFile} disabled={!ready}>
            <T m={canShare ? ui.shareFile : ui.exportFile} />
          </button>
          <button type="button" class="btn" onClick={copyText} disabled={!ready}>
            <T m={ui.copyText} />
          </button>
        </div>
        {exportNote?.kind === 'exported' && (
          <p class="note ok" role="status">
            <T m={ui.exported} />
          </p>
        )}
        {exportNote?.kind === 'copied' && (
          <p class="note ok" role="status">
            <T m={ui.copied} />
          </p>
        )}
        {exportNote?.kind === 'copy-fallback' && (
          <div class="note">
            <p role="status">
              <T m={ui.copyFallback} />
            </p>
            <textarea
              class="textbox"
              readOnly
              rows={4}
              value={exportNote.text}
              onFocus={(e) => e.currentTarget.select()}
              onCopy={() => markExported()}
            />
          </div>
        )}
        {ready && (
          <p class="hint">{exported ? <T m={ui.lastExport} a={[dateOf(exported)]} /> : <T m={ui.neverExported} />}</p>
        )}

        <h3>
          <T m={ui.importH} />
        </h3>
        <div class="button-row">
          <button type="button" class="btn" onClick={() => fileInput.current?.click()} disabled={!ready}>
            <T m={ui.importFile} />
          </button>
          <input ref={fileInput} type="file" accept=".json,application/json,text/plain" hidden onChange={importFile} />
        </div>
        <label class="paste">
          <span>
            <T m={ui.pasteLabel} />
          </span>
          <textarea class="textbox" rows={3} value={pasted} onInput={(e) => setPasted(e.currentTarget.value)} spellcheck={false} />
        </label>
        <div class="button-row">
          <button type="button" class="btn" onClick={() => runImport(pasted)} disabled={!ready || !pasted.trim()}>
            <T m={ui.importText} />
          </button>
        </div>
        {importNote?.kind === 'imported' && (
          <p class="note ok" role="status">
            <T m={ui.importDone} a={[importNote.result.added, importNote.result.duplicates]} />
            {importNote.result.skipped > 0 && (
              <>
                {' '}
                <T m={ui.importSkipped} a={[importNote.result.skipped]} />
              </>
            )}{' '}
            <T m={ui.wordsReadNow} a={[num(lang, importNote.words)]} />
          </p>
        )}
        {importNote?.kind === 'import-error' && (
          <p class="note error" role="alert">
            <T m={importNote.reason === 'foreign' ? ui.importForeign : importNote.reason === 'too-big' ? ui.importTooBig : ui.importBroken} />
          </p>
        )}
      </section>
    </div>
  );
}
