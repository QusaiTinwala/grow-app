// Settings: theme, which sections to show, backup/restore.
import { db, STORES } from '../db.js';
import { icon } from '../icons.js';
import { rerender, toast } from '../core.js';
import { MODULES, getModules, setModule } from '../data.js';
import { exportBackup, shareBackup, canShare, importBackup } from '../backup.js';
import { today, diffDays, esc, debounce } from '../util.js';
import { APP_VERSION } from '../version.js';
import { TOTAL_QUOTES } from '../quotes.js';

export const THEMES = [
  ['midnight', 'Midnight', '#0e1116', '#4f8cff', '#232835'],
  ['warrior', 'Warrior', '#000000', '#ff8a1f', '#1e1e1e'],
  ['fresh', 'Fresh', '#f6f5f0', '#16a34a', '#e2e5dc'],
];
export function applyTheme(t) {
  const th = THEMES.find(x => x[0] === t) || THEMES[0];
  document.documentElement.className = 't-' + th[0];
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', th[2]);
  localStorage.setItem('theme', th[0]);
}

export const settingsScreen = {
  nav: null,
  async render() {
    const theme = localStorage.getItem('theme') || 'midnight';
    const mods = await getModules();
    const quoteMode = await db.getKV('quoteMode', 'twice');
    const last = await db.getKV('lastBackup');
    let usage = '';
    try { const e = await navigator.storage.estimate(); usage = `${(e.usage / 1048576).toFixed(1)} MB used`; } catch { }
    const persisted = await navigator.storage?.persisted?.();
    return `
      <div class="hdr back"><button class="iconbtn" data-act="back">${icon('chevron-left')}</button><h1>Settings</h1></div>
      <div class="card"><h3>Theme</h3><div class="themes">${THEMES.map(([k, l, bg, ac, ln]) => `
        <button class="th ${theme === k ? 'on' : ''}" data-act="theme" data-v="${k}"><div class="sw" style="background:${bg};${k === 'fresh' ? 'border:1px solid #e2e5dc' : ''}">
          <i style="background:${ac};width:60%"></i><i style="background:${ln}"></i><i style="background:${ln};width:80%"></i></div>${l}</button>`).join('')}</div></div>
      <div class="card"><h3>You</h3>
        <div class="flabel" style="margin-top:0">Your name (for the greeting)</div>
        <input class="input" data-in="name" value="${esc(await db.getKV('name', ''))}" placeholder="e.g. Qusai" autocomplete="off">
        <div class="flabel">Motivational quote on the home screen</div>
        <div class="opts wrap">${[['twice', 'Morning & night'], ['open', 'Every time I open'], ['off', 'Off']].map(([k, l]) => `<button class="opt ${quoteMode === k ? 'on' : ''}" data-act="qmode" data-v="${k}">${l}</button>`).join('')}</div>
        <div class="muted small" style="margin-top:8px">${TOTAL_QUOTES} quotes. Each one shows once before any repeats.</div>
      </div>
      <div class="card"><h3>Show in the app</h3>${MODULES.map(([k, l, ic]) => `
        <button class="tg" data-act="mod" data-k="${k}"><span class="l">${icon(ic)}${l}</span><span class="sw2 ${mods[k] ? '' : 'off'}"></span></button>`).join('')}</div>
      <div class="card"><h3>Your data</h3>
        <div class="hint" style="margin-top:0">${icon('info')} Everything is stored only on this phone. Make a backup every week so nothing is lost if the phone is lost or reset.</div>
        <button class="link" data-act="backup"><span class="l">${icon('download')}Save backup to phone</span><span>${last ? (diffDays(last, today()) === 0 ? 'Last: today' : `Last: ${diffDays(last, today())}d ago`) : 'Never'}</span></button>
        ${canShare() ? `<button class="link" data-act="share"><span class="l">${icon('share-2')}Send backup to Drive / WhatsApp…</span></button>` : ''}
        <label class="link" for="restore-input"><span class="l">${icon('upload')}Restore from backup</span></label>
        <input type="file" id="restore-input" accept=".json,.txt,application/json,text/plain" data-ch="restore" hidden>
        <div class="hint">${usage}${persisted ? ' · protected from automatic clean-up' : ''}</div>
      </div>
      <div class="card"><h3>Danger zone</h3>
        <button class="link danger" data-act="erase"><span class="l">${icon('trash-2')}Erase all data</span></button></div>
      <div class="center muted small">Grow v${APP_VERSION} · works offline · no account, no tracking</div>`;
  },
  actions: {
    name: debounce(el => db.setKV('name', el.value.trim()), 400),
    async qmode(el) { await db.setKV('quoteMode', el.dataset.v); rerender(); },
    theme(el) { applyTheme(el.dataset.v); db.setKV('theme', el.dataset.v); rerender(); },
    async mod(el) {
      const mods = await getModules();
      await setModule(el.dataset.k, !mods[el.dataset.k]);
      rerender();
    },
    async backup() { await exportBackup(); rerender(); },
    async share() { await shareBackup(); rerender(); },
    async restore(el) { const f = el.files?.[0]; el.value = ''; if (f) await importBackup(f); },
    async erase() {
      if (!confirm('Erase ALL data in this app? Make a backup first if you might want it back.')) return;
      if (prompt('Type ERASE to confirm') !== 'ERASE') return toast('Cancelled');
      for (const s of STORES) await db.clear(s);
      localStorage.clear();
      location.replace('#/'); location.reload();
    },
  },
};
