// Shared data logic: day records, modules (show/hide sections), streaks, personal bests.
import { db } from './db.js';
import { today, addDays, diffDays, fmtClock, plural } from './util.js';

export async function getDay(date) { return (await db.get('days', date)) || { date }; }
export async function patchDay(date, patch) {
  const d = await getDay(date);
  for (const [k, v] of Object.entries(patch)) {
    if (v === null || v === undefined || v === '') delete d[k]; else d[k] = v;
  }
  return db.put('days', d);
}

// Sections that can be switched on/off in Settings. To add one: add a line here.
export const MODULES = [
  ['workout', 'Workouts', 'dumbbell'],
  ['food', 'Food', 'utensils'],
  ['sleep', 'Sleep', 'moon'],
  ['body', 'Body weight', 'scale'],
  ['meditation', 'Meditation', 'brain'],
  ['screen', 'Screen time', 'smartphone'],
  ['journal', 'Journal', 'notebook-pen'],
  ['speak', 'Speaking practice', 'mic'],
  ['money', 'Money', 'wallet'],
  ['photos', 'Progress photos', 'camera'],
  ['discipline', 'Discipline', 'shield'],
  ['todo', 'To-do list', 'list-checks'],
  ['quit', 'Bad habits to quit', 'ban'],
];
export async function getModules() {
  const m = await db.getKV('modules', {});
  return Object.fromEntries(MODULES.map(([k]) => [k, m[k] !== false]));
}
export async function setModule(k, on) {
  const m = await db.getKV('modules', {});
  m[k] = on;
  await db.setKV('modules', m);
}

// ---- Streaks --------------------------------------------------------------
// Current streak: consecutive days ending today (or yesterday, so it doesn't "break" before you've logged today).
export function streak(set, t = today()) {
  let d = set.has(t) ? t : addDays(t, -1), n = 0;
  while (set.has(d)) { n++; d = addDays(d, -1); }
  return n;
}
export function bestStreak(set) {
  let best = 0, cur = 0, prev = null;
  for (const d of [...set].sort()) {
    cur = prev && diffDays(prev, d) === 1 ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = d;
  }
  return best;
}
export async function loadSets() {
  const [days, wos, speechDates] = await Promise.all([db.all('days'), db.all('workouts'), db.indexKeys('speech', 'date')]);
  return {
    days, wos,
    speak: new Set(speechDates),
    workout: new Set(wos.map(w => w.date)),
    posture: new Set(wos.filter(w => w.type === 'posture').map(w => w.date)),
    meditation: new Set(days.filter(d => d.meditation > 0).map(d => d.date)),
    journal: new Set(days.filter(d => d.journal?.trim()).map(d => d.date)),
    body: new Set(days.filter(d => d.weight).map(d => d.date)),
  };
}

// Bad habits: days clean since the last slip
export function habitStats(h, t = today()) {
  const marks = [h.start, ...(h.resets || [])].sort();
  const last = marks[marks.length - 1];
  let best = diffDays(last, t);
  for (let i = 1; i < marks.length; i++) best = Math.max(best, diffDays(marks[i - 1], marks[i]));
  return { current: Math.max(0, diffDays(last, t)), best, slips: (h.resets || []).length };
}

// ---- Workouts -------------------------------------------------------------
export const WTYPES = { run: ['Run', 'footprints'], swim: ['Swim', 'waves'], cali: ['Calisthenics', 'dumbbell'], posture: ['Posture', 'person-standing'] };

export function woSummary(w) {
  const dur = w.duration ? ` · ${w.duration} min` : '';
  if (w.type === 'run') return [w.distance && `${w.distance} km`, w.time && fmtClock(w.time)].filter(Boolean).join(' · ') || `Run${dur}`;
  if (w.type === 'swim') return [w.distance && `${w.distance} m`, w.time && fmtClock(w.time), w.stroke].filter(Boolean).join(' · ');
  if (w.type === 'cali') return plural(w.exercises?.length || 0, 'exercise') + dur;
  return plural(w.posture?.length || 0, 'move') + dur;
}

export const fmtPace = secPerKm => `${fmtClock(secPerKm)} /km`;

// Personal bests from all workouts
export function personalBests(wos) {
  const ex = {};
  let longestRun = null, bestPace = null, longestSwim = null;
  for (const w of wos) {
    if (w.type === 'cali') for (const e of w.exercises || []) {
      if (!e.sets?.length) continue;
      const key = `${e.name.trim().toLowerCase()}|${e.mode}`;
      const v = Math.max(...e.sets);
      if (!ex[key] || v > ex[key].v) ex[key] = { name: e.name.trim(), mode: e.mode, v, date: w.date };
    }
    if (w.type === 'run' && w.distance) {
      if (!longestRun || w.distance > longestRun.distance) longestRun = w;
      if (w.time && w.distance >= 1) {
        const p = w.time / w.distance;
        if (!bestPace || p < bestPace.pace) bestPace = { pace: p, w };
      }
    }
    if (w.type === 'swim' && w.distance && (!longestSwim || w.distance > longestSwim.distance)) longestSwim = w;
  }
  return { ex, longestRun, bestPace, longestSwim };
}
export const fmtPB = e => e.mode === 'hold' ? fmtClock(e.v) : `${e.v} reps`;

// ---- Money accounts --------------------------------------------------------
// A balance = the amount you set + every movement ADDED after you set it.
// (So entries from before you set up accounts are never counted twice.)
export const ACCOUNT_TYPES = { savings: ['Savings', 'landmark'], sip: ['SIP / Investments', 'trending-up'], personal: ['Personal', 'wallet'], other: ['Other', 'piggy-bank'] };

export function movement(m, accId, personalId) {
  if (m.kind === 'transfer') return (m.to === accId ? m.amount : 0) - (m.from === accId ? m.amount : 0);
  const acc = m.account ?? personalId;
  if (acc !== accId) return 0;
  return m.kind === 'income' ? m.amount : m.kind === 'expense' ? -m.amount : 0;
}
export function accountState(acc, money, personalId) {
  let bal = acc.base || 0, sinceValue = 0;
  for (const m of money) {
    const mv = movement(m, acc.id, personalId);
    if (!mv) continue;
    if ((m.ts || 0) > (acc.baseTs || 0)) bal += mv;
    if (acc.value != null && (m.ts || 0) > (acc.valueTs || 0)) sinceValue += mv;
  }
  const current = acc.value != null ? acc.value + sinceValue : bal;   // SIP: market value if you entered it
  return { balance: bal, current, gain: acc.value != null ? current - bal : null };
}
export async function loadAccounts() {
  const [accounts, money] = await Promise.all([db.all('accounts'), db.all('money')]);
  accounts.sort((a, b) => (a.order ?? a.id) - (b.order ?? b.id));
  const personalId = accounts.find(a => a.type === 'personal')?.id;
  return { accounts, money, personalId, state: Object.fromEntries(accounts.map(a => [a.id, accountState(a, money, personalId)])) };
}
// Is this month's SIP for an account already recorded?
export const sipDone = (acc, money, ym) => money.some(m => m.kind === 'transfer' && m.sip && m.to === acc.id && m.date.startsWith(ym));
