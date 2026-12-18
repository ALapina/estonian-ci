// An interface string in all three languages; CSS shows the one `<html data-lang>` names (src/lib/i18n.ts).
// Used in Astro pages, rendered to static HTML there, and inside islands, where it renders the same on the
// server and in the browser, so hydration never sees a mismatch and the page never flashes in English.
import { useEffect, useState } from 'preact/hooks';
import { currentLang, DEFAULT_LANG, LANG_EVENT, LANGS, type Lang } from '../lib/i18n';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- messages take different arguments.
type AnyMsg = Record<Lang, string | ((...args: any[]) => string)>;

interface Props {
  m: AnyMsg;
  /** Arguments of a message that is a function. */
  a?: unknown[];
}

export default function T({ m, a = [] }: Props) {
  return (
    <>
      {LANGS.map((l) => {
        const v = m[l];
        return <span data-l={l}>{typeof v === 'function' ? v(...a) : v}</span>;
      })}
    </>
  );
}

/**
 * The page's language, for attributes and `<option>` texts. English on the server and on the first render,
 * so hydration matches; the real language arrives in the effect and follows every switch.
 */
export function useLang(): Lang {
  const [lang, setLang] = useState<Lang>(DEFAULT_LANG);
  useEffect(() => {
    const update = () => setLang(currentLang());
    update();
    window.addEventListener(LANG_EVENT, update);
    return () => window.removeEventListener(LANG_EVENT, update);
  }, []);
  return lang;
}
