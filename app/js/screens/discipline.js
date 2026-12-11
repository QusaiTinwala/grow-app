// Discipline: a private, password-protected streak tracker.
// Entries are encrypted on the phone with your 4-digit password (AES-GCM, key derived with PBKDF2).
// They never appear on the Calendar, Today or Progress screens.
import { db } from '../db.js';
import { icon } from '../icons.js';
import { rerender, toast, openSheet, closeSheet, goBack } from '../core.js';
import { esc, today, ymd, pad, diffDays, thisMonth, addMonths, fmtMonth, fmtDay, val } from '../util.js';

const PIN_LEN = 4;
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = u8 => btoa(String.fromCharCode(...u8));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function deriveKey(pin, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 300000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(key, salt, data) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(data))));
  await db.setKV('discipline', { salt: b64(salt), iv: b64(iv), ct: b64(ct) });
}
async function unseal(pin) {
  const box = await db.getKV('discipline');
  const salt = unb64(box.salt), key = await deriveKey(pin, salt);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct)); // throws on wrong PIN
  return { key, salt, data: JSON.parse(dec.decode(plain)) };
}

// session state (cleared when you leave the screen or switch apps)
let S = null;          // { key, salt, data: { entries: [{ts, note}], goal, created } }
let pin = '', mode = 'unlock', firstPin = '', msg = '', calYm = thisMonth();
const lock = () => { S = null; pin = ''; msg = ''; };
document.addEventListener('visibilitychange', () => { if (document.hidden && S) { lock(); if (location.hash.startsWith('#/discipline')) rerender(); } });

const save = () => seal(S.key, S.salt, S.data);

function keypad(title, sub) {
  return `<div class="lock">
    <div class="bigic">${icon('shield')}</div><h2>${title}</h2><p class="${msg ? 'err' : ''}">${msg || sub}</p>
    <div class="dots">${Array.from({ length: PIN_LEN }, (_, i) => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join('')}</div>
    <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-act="key" data-v="${n}">${n}</button>`).join('')}
      ${mode === 'unlock' ? '<button class="e" data-act="forgot">Forgot?</button>' : '<button class="e" data-act="pin-cancel">Cancel</button>'}
      <button data-act="key" data-v="0">0</button><button class="e" data-act="key-del" aria-label="Delete">${icon('delete')}</button></div></div>`;
}

function stats(d) {
  const ents = [...d.entries].sort((a, b) => a.ts.localeCompare(b.ts));
  const dates = ents.map(e => e.ts.slice(0, 10));
  const lastTs = ents.length ? ents[ents.length - 1].ts : null;
  const since = lastTs ? new Date(lastTs) : new Date(d.created + 'T00:00');
  const hours = Math.max(0, (Date.now() - since) / 36e5);
  const marks = [d.created, ...dates];
  let longest = 0;
  for (let i = 1; i < marks.length; i++) longest = Math.max(longest, diffDays(marks[i - 1], marks[i]));
  const current = Math.floor(hours / 24);
  longest = Math.max(longest, current);
  const m = thisMonth(), lm = addMonths(m, -1);
  return { ents, dates: new Set(dates), current, hours, since, longest, thisM: dates.filter(x => x.startsWith(m)).length, lastM: dates.filter(x => x.startsWith(lm)).length };
}

function unlockedView() {
  const d = S.data, s = stats(d), goal = d.goal || 30;
  const C = 2 * Math.PI * 86, frac = Math.min(1, s.current / goal);
  // month calendar
  const first = new Date(+calYm.slice(0, 4), +calYm.slice(5, 7) - 1, 1), off = (first.getDay() + 6) % 7;
  const n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), t = today();
  let cells = '<div></div>'.repeat(off);
  for (let i = 1; i <= n; i++) {
    const day = `${calYm}-${pad(i)}`;
    const cls = s.dates.has(day) ? 'slip' : day > t ? 'fut' : day >= d.created ? 'clean' : '';
    cells += `<div class="d ${cls} ${day === t ? 'today' : ''}">${i}</div>`;
  }
  const sinceTxt = s.ents.length ? `since ${fmtDay(ymd(s.since), { day: 'numeric', month: 'short' })}, ${pad(s.since.getHours())}:${pad(s.since.getMinutes())}` : `since you started on ${fmtDay(d.created, { day: 'numeric', month: 'short' })}`;
  return `
    <div class="hdr back"><button class="iconbtn" data-act="back">${icon('chevron-left')}</button><h1 style="flex:1">Discipline</h1>
      <button class="iconbtn" data-act="menu" aria-label="Options">${icon('settings')}</button>
      <button class="iconbtn" data-act="lock" aria-label="Lock">${icon('lock')}</button></div>
    <div class="ring">
      <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="86" class="ring-bg"/><circle cx="100" cy="100" r="86" class="ring-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}" transform="rotate(-90 100 100)"/></svg>
      <div class="in"><b>${s.current}</b><span>${s.current === 1 ? 'day' : 'days'} in control</span><em data-act="goal">Goal: ${goal} days ${icon('pencil')}</em></div>
    </div>
    <div class="center muted small" style="margin:-4px 0 14px">${s.current < 2 ? `${Math.floor(s.hours)} hours ` : ''}${sinceTxt}</div>
    <div class="stats"><div class="stat"><b>${s.longest}</b><span>Longest streak</span></div><div class="stat"><b>${s.thisM}</b><span>This month</span></div><div class="stat"><b>${s.lastM}</b><span>Last month</span></div></div>
    <div class="card"><h3>${fmtMonth(calYm)} <span class="month"><button class="iconbtn sm" data-act="cal" data-n="-1">${icon('chevron-left')}</button><button class="iconbtn sm" data-act="cal" data-n="1">${icon('chevron-right')}</button></span></h3>
      <div class="mcal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(h => `<div class="h">${h}</div>`).join('')}${cells}</div>
      <div class="legend"><span><i style="background:var(--good)"></i>In control</span><span><i style="background:var(--bad)"></i>Entry</span></div></div>
    ${s.ents.length ? `<div class="card"><h3>Recent entries</h3>${s.ents.slice(-8).reverse().map(e => `<div class="li"><span>${fmtDay(e.ts.slice(0, 10), { weekday: 'short', day: 'numeric', month: 'short' })}, ${e.ts.slice(11, 16)}${e.note ? ` <small class="muted">· ${esc(e.note)}</small>` : ''}</span>
      <button class="iconbtn sm" data-act="del" data-ts="${e.ts}" aria-label="Delete">${icon('x')}</button></div>`).join('')}</div>` : ''}
    <div class="footer"><div><button class="btn ghost wide" data-act="add">${icon('plus')} Add entry</button></div></div>`;
}

export const disciplineScreen = {
  nav: null,
  async render() {
    if (S && mode === 'unlock') return unlockedView();
    const box = await db.getKV('discipline');
    if (!box && mode === 'unlock') mode = 'create';
    if (mode === 'create') return keypad('Create a password', `Choose a ${PIN_LEN}-digit password for Discipline`);
    if (mode === 'confirm') return keypad('Confirm password', 'Enter the same password again');
    return keypad('Discipline', 'Enter your password to open');
  },
  leave() { lock(); mode = 'unlock'; firstPin = ''; calYm = thisMonth(); },
  actions: {
    async key(el) {
      if (pin.length >= PIN_LEN) return;
      pin += el.dataset.v; msg = '';
      await rerender();
      if (pin.length < PIN_LEN) return;
      const p = pin; pin = '';
      if (mode === 'create') { firstPin = p; mode = 'confirm'; return rerender(); }
      if (mode === 'confirm') {
        if (p !== firstPin) { mode = 'create'; msg = "Passwords didn't match — try again"; return rerender(); }
        const old = S?.data;                        // set when changing the password
        const salt = crypto.getRandomValues(new Uint8Array(16));
        S = { key: await deriveKey(p, salt), salt, data: old || { entries: [], goal: 30, created: today() } };
        await save(); mode = 'unlock'; firstPin = '';
        toast(old ? 'Password changed' : 'Password set — keep it safe');
        return rerender();
      }
      try { S = await unseal(p); }
      catch { msg = 'Wrong password'; }
      rerender();
    },
    'pin-cancel'() {
      pin = ''; msg = ''; firstPin = '';
      if (S) { mode = 'unlock'; rerender(); } else goBack();
    },
    'key-del'() { pin = pin.slice(0, -1); rerender(); },
    async forgot() {
      if (!confirm('Forgot your password?\n\nThe only way back in is to reset Discipline. This permanently erases all Discipline entries. Continue?')) return;
      if (!confirm('Are you sure? This cannot be undone.')) return;
      await db.del('kv', 'discipline');
      mode = 'create'; pin = ''; msg = '';
      toast('Discipline was reset');
      rerender();
    },
    lock() { lock(); rerender(); },
    cal(el) { calYm = addMonths(calYm, +el.dataset.n); rerender(); },
    async goal() {
      const v = prompt('Your streak goal (days):', S.data.goal || 30);
      const n = parseInt(v);
      if (!n || n < 1) return;
      S.data.goal = n; await save(); rerender();
    },
    add() {
      const now = new Date();
      openSheet({
        html: `<h2 class="sh-title">Add entry</h2><div class="sh-sub">This resets your current streak. Be honest — that's how you grow.</div>
          <div class="frow"><label><div class="flabel">Date</div><input class="input" type="date" name="d" value="${ymd(now)}" max="${today()}"></label>
          <label><div class="flabel">Time</div><input class="input" type="time" name="t" value="${pad(now.getHours())}:${pad(now.getMinutes())}"></label></div>
          <div class="flabel">Note (optional)</div><input class="input" name="note" placeholder="e.g. trigger: bored, late night" autocomplete="off">
          <div class="sh-actions"><button class="btn ghost" data-act="sheet-close">Cancel</button><button class="btn" data-act="save">Save</button></div>`,
        actions: {
          async save(el) {
            const s = el.closest('.sheet');
            const d = val(s, 'd'), tm = val(s, 't');
            if (!d || !tm || !S) return;
            S.data.entries.push({ ts: `${d}T${tm}`, note: val(s, 'note') || undefined });
            if (d < S.data.created) S.data.created = d;
            await save(); await closeSheet(); toast('Saved. New streak starts now 💪'); rerender();
          },
        },
      });
    },
    async del(el) {
      if (!confirm('Delete this entry?')) return;
      S.data.entries = S.data.entries.filter(e => e.ts !== el.dataset.ts);
      await save(); rerender();
    },
    menu() {
      openSheet({
        html: `<h2 class="sh-title">Discipline settings</h2>
          <button class="dl" data-act="change">${icon('key-round')} Change password<span>${icon('chevron-right')}</span></button>
          <button class="dl" data-act="start">${icon('calendar-days')} Tracking started<span>${fmtDay(S.data.created, { day: 'numeric', month: 'short', year: 'numeric' })}</span></button>
          <div class="hint">${icon('info')} Entries are encrypted with your password and only visible here. If you forget the password, they can't be recovered.</div>`,
        actions: {
          async change() { await closeSheet(); mode = 'create'; pin = ''; rerender(); },
          async start() {
            const v = prompt('Tracking start date (YYYY-MM-DD):', S.data.created);
            if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
            S.data.created = v; await save(); await closeSheet(); rerender();
          },
        },
      });
    },
  },
};
