// The quiet "Make a backup" line on the home screen (DESIGN.md 9.6): shown when progress made in this
// browser has gone more than 14 days without an export (state.ts `backupDue`). It goes away after an export.
import { useEffect, useState } from 'preact/hooks';
import { ui } from '../lib/i18n';
import { backupDue, storageWorks, subscribe } from '../lib/state';
import T from './T';

interface Props {
  /** The export section of the Settings page. */
  href: string;
}

export default function BackupReminder({ href }: Props) {
  const [due, setDue] = useState(false);
  useEffect(() => {
    const check = () => setDue(storageWorks() && backupDue());
    check();
    return subscribe(check);
  }, []);
  if (!due) return null;
  return (
    <p class="backup-reminder" role="status">
      <T m={ui.backupReminder} /> <a href={href}><T m={ui.backupLink} /></a>
    </p>
  );
}
