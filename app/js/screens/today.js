// Today (home) screen + the "day" screen for looking at / editing any past day.
import { db } from '../db.js';
import { icon } from '../icons.js';
import { go, replaceRoute, rerender } from '../core.js';
import { getDay, getModules, loadSets, streak, WTYPES, habitStats, woSummary } from '../data.js';
import { esc, today, fmtLong, fmtDay, greeting, fmtMins, inr, diffDays, sum, addDays, plural } from '../util.js';
import * as S from '../sheets.js';
import { txSheet } from './money.js';
import { exportBackup } from '../backup.js';

// The grid of quick-log tiles for a date
export async function tiles(date, mods) {
  const [day, wos, tx, photos] = await Promise.all([
    getDay(date), db.byIndex('workouts', 'date', date), db.byIndex('money', 'date', date), db.count('photos', 'date', date)]);
  const meals = ['breakfast', 'lunch', 'dinner', 'snacks'].filter(k => day.food?.[k]?.trim()).length;
  const spent = sum(tx.filter(t => t.kind === 'expense'), t => t.amount);
  const out = [];
  const t = (key, ic, name, sub, act, ok = false, lock = false) => mods[key] && out.push(
    `<button class="tile" data-act="${act}" data-date="${date}">${lock ? `<span class="lk">${icon('lock')}</span>` : ''}
      <span class="ib">${icon(ic)}</span><span><b>${name}</b><span class="${ok ? 'ok' : ''}">${sub}</span></span></button>`);
  t('workout', 'dumbbell', 'Workout', wos.length ? (wos.length > 1 ? `${wos.length} done ✓` : `${WTYPES[wos[0].type][0]} ✓`) : 'Not yet', 'tile-workout', wos.length > 0);
  t('food', 'utensils', 'Food', meals ? `${meals} of 4 meals` : 'Tap to add', 'tile-food', meals >= 3);
  t('sleep', 'moon', 'Sleep', day.sleep ? fmtMins(day.sleep.mins) : 'Tap to add', 'tile-sleep');
  t('body', 'scale', 'Body weight', day.weight ? `${day.weight} kg` : 'Tap to add', 'tile-body');
  t('meditation', 'brain', 'Meditate', day.meditation ? `${day.meditation} min ✓` : 'Not yet', 'tile-meditation', !!day.meditation);
  t('screen', 'smartphone', 'Screen time', day.screen != null ? fmtMins(day.screen) : 'Tap to add', 'tile-screen');
  t('journal', 'notebook-pen', 'Journal', day.journal?.trim() ? 'Written ✓' : 'Write', 'tile-journal', !!day.journal?.trim());
  t('money', 'wallet', 'Money', spent ? `${inr(spent)} spent` : 'Add expense', 'tile-money');
  t('photos', 'camera', 'Photo', photos ? `${photos} added ✓` : 'Add photo', 'tile-photos', photos > 0);
  t('discipline', 'shield', 'Discipline', 'Private', 'tile-discipline', false, true);
  return `<div class="grid">${out.join('')}</div>`;
}

export const tileActions = {
  'tile-workout': el => go(`#/workout/${el.dataset.date}`),
  'tile-food': el => go(`#/food/${el.dataset.date}`),
  'tile-journal': el => go(`#/journal/${el.dataset.date}`),
  'tile-sleep': el => S.sleepSheet(el.dataset.date),
  'tile-body': el => S.bodySheet(el.dataset.date),
  'tile-meditation': el => S.meditationSheet(el.dataset.date),
  'tile-screen': el => S.screenSheet(el.dataset.date),
  'tile-money': el => txSheet({ kind: 'expense', date: el.dataset.date }),
  'tile-photos': () => go('#/photos'),
  'tile-discipline': () => go('#/discipline'),
};

async function todoCard(date) {
  const [todos, goals] = await Promise.all([db.all('todos'), db.all('goals')]);
  const gmap = Object.fromEntries(goals.map(g => [g.id, g]));
  const list = todos.filter(t => !t.done || t.done === date)
    .sort((a, b) => (!!a.done - !!b.done) || a.created.localeCompare(b.created) || a.id - b.id);
  const doneN = list.filter(t => t.done).length;
  const rows = list.map(t => {
    const tags = [];
    if (!t.done && t.created < date) tags.push(`<em class="old">${diffDays(t.created, date) === 1 ? 'yesterday' : fmtDay(t.created, { day: 'numeric', month: 'short' })}</em>`);
    if (t.goalId && gmap[t.goalId]) tags.push(`<em>${icon('target')}${esc(gmap[t.goalId].title)}</em>`);
    return `<div class="todo ${t.done ? 'done' : ''}">
      <button class="cb ${t.done ? 'on' : ''}" data-act="todo-toggle" data-id="${t.id}" aria-label="Done">${t.done ? icon('check') : ''}</button>
      <button class="tt" data-act="todo-edit" data-id="${t.id}">${esc(t.text)}</button>${tags.join('')}</div>`;
  }).join('');
  return `<div class="card"><h3>To-do today ${list.length ? `<small class="muted">${doneN} of ${list.length}</small>` : ''}</h3>
    ${rows || '<div class="empty">No tasks yet.</div>'}
    <button class="add" data-act="todo-add">${icon('plus')} Add task</button></div>`;
}

async function quitCard() {
  const habits = await db.all('habits');
  const rows = habits.map(h => {
    const n = habitStats(h).current;
    return `<button class="quit" data-act="habit-open" data-id="${h.id}"><b>${esc(h.name)}</b><span>${plural(n, 'day')} clean</span></button>`;
  }).join('');
  return `<div class="card"><h3>Quitting <button class="link-btn" data-act="habit-add">${icon('plus')} Add</button></h3>
    ${rows || '<div class="empty">Add a bad habit you want to quit and watch your clean streak grow.</div>'}</div>`;
}

async function backupBanner() {
  const last = await db.getKV('lastBackup');
  const [days, wos] = await Promise.all([db.all('days'), db.all('workouts')]);
  if (days.length + wos.length < 3) return '';
  const ago = last ? diffDays(last, today()) : null;
  if (ago !== null && ago < 7) return '';
  return `<div class="banner">${icon('download')}<div><b>Back up your data</b><span>${ago === null ? 'You have never made a backup' : `Last backup ${ago} days ago`}</span></div>
    <button class="btn sm" data-act="backup-now">Back up</button></div>`;
}

const commonActions = {
  ...tileActions,
  async 'todo-toggle'(el) {
    const t = await db.get('todos', +el.dataset.id);
    t.done = t.done ? null : (curDate || today());
    await db.put('todos', t);
    rerender();
  },
  async 'todo-edit'(el) { S.todoSheet(await db.get('todos', +el.dataset.id)); },
  'todo-add': () => S.todoSheet(),
  'habit-add': () => S.habitNewSheet(),
  'habit-open': el => S.habitSheet(+el.dataset.id),
  'backup-now': () => exportBackup(),
};
let curDate = null;

export const todayScreen = {
  nav: 'today',
  async render() {
    const date = curDate = today();
    const mods = await getModules();
    const sets = await loadSets();
    const chips = [['workout', 'Workout', mods.workout], ['meditation', 'Meditation', mods.meditation], ['posture', 'Posture', mods.workout], ['journal', 'Journal', mods.journal], ['body', 'Weigh-in', mods.body]]
      .filter(c => c[2]).map(([k, l]) => `<div class="chip">${icon('flame')}${streak(sets[k])} <span>${l}</span></div>`).join('');
    return `
      <div class="hdr"><div><div class="sub">${fmtLong(date)}</div><h1>${greeting()}</h1></div>
        <button class="iconbtn" data-act="go" data-go="#/settings" aria-label="Settings">${icon('settings')}</button></div>
      ${await backupBanner()}
      <div class="chips">${chips}</div>
      <div class="sec">Quick log</div>
      ${await tiles(date, mods)}
      ${mods.todo ? await todoCard(date) : ''}
      ${mods.quit ? await quitCard() : ''}`;
  },
  actions: commonActions,
};

// A past (or future) day: same tiles, so you can fill in or fix anything you missed
export const dayScreen = {
  nav: 'calendar',
  async render(date = today()) {
    curDate = date;
    const mods = await getModules();
    const [day, wos] = await Promise.all([getDay(date), db.byIndex('workouts', 'date', date)]);
    return `
      <div class="hdr back"><button class="iconbtn" data-act="back" data-fallback="#/calendar">${icon('chevron-left')}</button>
        <div style="flex:1"><div class="sub">${date === today() ? 'Today' : diffDays(date, today()) === 1 ? 'Yesterday' : fmtDay(date, { year: 'numeric' })}</div><h1>${fmtDay(date, { weekday: 'long', day: 'numeric', month: 'short' })}</h1></div>
        <button class="iconbtn" data-act="day-move" data-n="-1" aria-label="Previous day">${icon('chevron-left')}</button>
        <button class="iconbtn" data-act="day-move" data-n="1" aria-label="Next day">${icon('chevron-right')}</button></div>
      ${await tiles(date, mods)}
      ${wos.length ? `<div class="card"><h3>Workouts</h3>${wos.map(w => `<button class="dl" data-act="go" data-go="#/workout/${date}/${w.id}">${icon(WTYPES[w.type][1])} ${WTYPES[w.type][0]}<span>${woSummary(w)}</span></button>`).join('')}</div>` : ''}
      ${day.journal?.trim() ? `<div class="card"><h3>Journal</h3><div class="snippet">${esc(day.journal)}</div></div>` : ''}`;
  },
  actions: {
    ...commonActions,
    'day-move': el => replaceRoute(`#/day/${addDays(curDate, +el.dataset.n)}`),
  },
};
