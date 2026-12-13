// Backup & restore: one JSON file with everything (photos included).
import { db, STORES } from './db.js';
import { toast } from './core.js';
import { today } from './util.js';

const toDataURL = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
const fromDataURL = async u => (await fetch(u)).blob();

async function buildFile() {
  const data = {};
  for (const s of STORES) {
    let rows = await db.all(s);
    rows = await Promise.all(rows.map(async r => r.blob instanceof Blob ? { ...r, blob: await toDataURL(r.blob) } : r));   // photos, voice recordings
    data[s] = rows;
  }
  const json = JSON.stringify({ app: 'grow', format: 1, exported: new Date().toISOString(), data });
  return new File([json], `grow-backup-${today()}.json`, { type: 'application/json' });
}

// Save the backup file to the phone's Downloads folder
export async function exportBackup() {
  toast('Preparing backup…');
  const file = await buildFile();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  await db.setKV('lastBackup', today());
  toast(`Saved ${file.name} to Downloads`);
}

// Send the backup to Google Drive, WhatsApp, Gmail… (Android share menu)
export const canShare = () => !!navigator.canShare?.({ files: [new File(['x'], 'x.txt', { type: 'text/plain' })] });
export async function shareBackup() {
  toast('Preparing backup…');
  const f = await buildFile();
  // Android only shares certain file types, so send it as .txt; restoring accepts both.
  const file = new File([f], f.name.replace('.json', '.json.txt'), { type: 'text/plain' });
  try {
    await navigator.share({ files: [file], title: 'Grow backup' });
    await db.setKV('lastBackup', today());
  } catch (e) {
    if (e.name !== 'AbortError') toast('Sharing failed — use "Save to phone" instead');
  }
}

export async function importBackup(file) {
  let parsed;
  try { parsed = JSON.parse(await file.text()); } catch { return toast('That file is not a Grow backup'); }
  if (parsed?.app !== 'grow' || !parsed.data) return toast('That file is not a Grow backup');
  const when = new Date(parsed.exported).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  if (!confirm(`Restore backup from ${when}?\n\nThis REPLACES everything currently in the app with the backup.`)) return;
  for (const s of STORES) {
    if (!parsed.data[s]) continue;
    await db.clear(s);
    for (const row of parsed.data[s]) {
      if (typeof row.blob === 'string' && row.blob.startsWith('data:')) row.blob = await fromDataURL(row.blob);
      await db.put(s, row);
    }
  }
  const theme = parsed.data.kv?.find(r => r.k === 'theme')?.v;
  if (theme) localStorage.setItem('theme', theme);
  alert('Backup restored.');
  location.replace('#/');
  location.reload();
}
