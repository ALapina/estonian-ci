// Save a text for offline reading (DESIGN.md 9.3): its page, audio and timings go into a cache that the
// service worker (src/sw.js) reads when the network is gone. Hidden where the Cache API is missing.
// Audio URLs carry the recording's version (?v=): when a text gets new audio, the saved copy is "out of
// date" until the reader saves it again, which also drops the old recording.
import { useEffect, useState } from 'preact/hooks';
import { ui } from '../lib/i18n';
import T from './T';

export const OFFLINE_CACHE = 'estonian-ci-offline';

interface Props {
  /** Absolute URLs of the files to keep: the page first. */
  files: string[];
}

type Status = 'unknown' | 'none' | 'stale' | 'saving' | 'saved' | 'error';

const pathOf = (u: string) => new URL(u, location.href).pathname;

export default function OfflineToggle({ files }: Props) {
  const [status, setStatus] = useState<Status>('unknown');
  const supported = typeof window !== 'undefined' && 'caches' in window;

  useEffect(() => {
    if (!('caches' in window)) return;
    caches
      .open(OFFLINE_CACHE)
      .then((c) => Promise.all(files.map((f) => c.match(f))))
      .then((hits) => setStatus(!hits[0] ? 'none' : hits.every(Boolean) ? 'saved' : 'stale'))
      .catch(() => setStatus('none'));
  }, [files.join(' ')]);

  if (!supported || status === 'unknown') return null;

  const save = async () => {
    setStatus('saving');
    try {
      const cache = await caches.open(OFFLINE_CACHE);
      await cache.addAll(files);
      // Drop other versions of the same files (an older recording of this text).
      const keep = new Set(files.map((f) => new URL(f, location.href).href));
      const paths = new Set(files.map(pathOf));
      const old = (await cache.keys()).filter((r) => paths.has(pathOf(r.url)) && !keep.has(r.url));
      await Promise.all(old.map((r) => cache.delete(r)));
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  };
  const remove = async () => {
    const cache = await caches.open(OFFLINE_CACHE);
    const paths = new Set(files.map(pathOf));
    const mine = (await cache.keys()).filter((r) => paths.has(pathOf(r.url)));
    await Promise.all(mine.map((r) => cache.delete(r)));
    setStatus('none');
  };

  return (
    <p class="offline">
      {status === 'saved' ? (
        <>
          <span class="offline-ok">
            <T m={ui.offlineSaved} />
          </span>{' '}
          <button type="button" class="link-btn" onClick={remove}>
            <T m={ui.offlineRemove} />
          </button>
        </>
      ) : (
        <button type="button" class="link-btn" onClick={save} disabled={status === 'saving'}>
          <T
            m={
              status === 'saving'
                ? ui.offlineSaving
                : status === 'error'
                  ? ui.offlineError
                  : status === 'stale'
                    ? ui.offlineStale
                    : ui.offlineSave
            }
          />
        </button>
      )}
    </p>
  );
}
