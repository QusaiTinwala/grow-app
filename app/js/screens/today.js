// Today (home) screen + the "day" screen for looking at / editing any past day.
import { db } from '../db.js';
import { icon } from '../icons.js';
import { go, replaceRoute, rerender } from '../core.js';
import { getDay, getModules, loadSets, streak, WTYPES, habitStats, woSummary } from '../data.js';
import { esc, today, fmtLong, fmtDay, greeting, fmtMins, inr, diffDays, sum, addDays, plural } from '../util.js';
import * as S from '../sheets.js';
import { txSheet, dueSips, recordSip } from './money.js';
import { progress } from './goals.js';
import { getQuote } from '../quotes.js';
import { exportBackup } from '../backup.js';

// Round log buttons for a date (green ✓ once something is logged)
export async function logButtons(date, mods) {
  const [day, wos, tx, photos, speech] = await Promise.all([
    getDay(date), db.byIndex('workouts', 'date', date), db.byIndex('money', 'date', date), db.count('photos', 'date', date), db.count('speech', 'date', date)]);
  const meals = ['breakfast', 'lunch', 'dinner', 'snacks'].filter(k => day.food?.[k]?.trim()).length;
  const out = [];
  const b = (key, ic, label, act, done, title) => mods[key] && out.push(
    `<button class="lb ${done ? 'done' : ''}" data-act="${act}" data-date="${date}" title="${title || label}"><span class="ib">${icon(done ? 'check' : ic)}</span><span>${label}</span></button>`);
  b('workout', 'dumbbell', 'Workout', 'tile-workout', wos.length > 0, wos.length ? `${wos.length} workout(s)` : '');
  b('food', 'utensils', meals ? `Food ${meals}/4` : 'Food', 'tile-food', meals >= 3);
  b('sleep', 'moon', day.sleep ? fmtMins(day.sleep.mins) : 'Sleep', 'tile-sleep', !!day.sleep);
  b('body', 'scale', day.weight ? `${day.weight} kg` : 'Weight', 'tile-body', !!day.weight);
  b('meditation', 'brain', day.meditation ? `${day.meditation} min` : 'Meditate', 'tile-meditation', !!day.meditation);
  b('screen', 'smartphone', day.screen != null ? fmtMins(day.screen) : 'Screen', 'tile-screen', day.screen != null);
  b('journal', 'notebook-pen', 'Journal', 'tile-journal', !!day.journal?.trim());
  b('speak', 'mic', 'Speak', 'tile-speak', speech > 0);
  b('money', 'wallet', 'Money', 'tile-money', tx.some(t => t.kind !== 'transfer'));
  b('photos', 'camera', 'Photo', 'tile-photos', photos > 0);
  b('discipline', 'shield', 'Discipline', 'tile-discipline', false);
  return `<div class="circ">${out.join('')}</div>`;
}

// Goal banner(s) at the top — swipe for the next goal
async function goalHero() {
  const [goals, money] = await Promise.all([db.all('goals'), db.all('money')]);
  const active = goals.filter(g => !g.done).sort((a, b) => (a.horizon === b.horizon ? 0 : a.horizon === '6m' ? -1 : 1) || (a.target || '9').localeCompare(b.target || '9'));
  if (!active.length) return `<button class="hero" data-act="go" data-go="#/goal/new/6m"><small>Why you're doing this</small><h2>Set your first goal</h2>
    <div class="meta"><span>A clear goal keeps you going on hard days</span>${icon('chevron-right')}</div></button>`;
  const slides = active.map(g => {
    const p = progress(g, money), pct = Math.round(Math.max(0, Math.min(1, p.pct)) * 100);
    const left = g.target ? diffDays(today(), g.target) : null;
    return `<button class="hero" data-act="go" data-go="#/goal/${g.id}"><small>Why you're doing this</small><h2>${esc(g.title)}</h2>
      <div class="meta"><span>${p.label}${left != null ? ` · ${left >= 0 ? plural(left, 'day') + ' left' : 'target date passed'}` : ''}</span><b>${pct}%</b></div>
      <div class="bar"><i style="width:${pct}%"></i></div></button>`;
  }).join('');
  return `<div class="heros" id="heros">${slides}</div>${active.length > 1 ? `<div class="hdots" id="hdots">${active.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}`;
}

async function quoteCard() {
  const mode = await db.getKV('quoteMode', 'twice');
  if (mode === 'off') return '';
  const q = await getQuote(mode);
  return `<div class="quote">${icon('quote')}<div class="qt"><p>${esc(q.text)}</p>${q.by ? `<small>— ${esc(q.by)}</small>` : ''}</div>
    <button class="iconbtn sm" data-act="quote-next" aria-label="Another quote">${icon('refresh-cw')}</button></div>`;
}

async function sipBanner() {
  return (await dueSips()).map(({ acc, from }) => `<div class="banner">${icon('trending-up')}<div><b>SIP due: ${inr(acc.sip.amount)}</b><span>From ${esc(from?.name || 'Savings')} → ${esc(acc.name)}</span></div>
    <button class="btn sm" data-act="sip-record" data-id="${acc.id}">Record</button></div>`).join('');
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
  'tile-speak': () => go('#/speak'),
};

let todoTab = 'today';
const planDay = t => t.day || t.created;

const isDaily = t => !!t.daily;
const dailyDone = (t, d) => (t.doneOn || []).includes(d);

async function todoCard(date) {
  const [all, goals] = await Promise.all([db.all('todos'), db.all('goals')]);
  const gmap = Object.fromEntries(goals.map(g => [g.id, g]));
  const tom = addDays(date, 1);
  const daily = all.filter(t => isDaily(t) && t.created <= date).sort((a, b) => a.id - b.id);
  const todos = all.filter(t => !isDaily(t));
  const byDay = (a, b) => planDay(a).localeCompare(planDay(b)) || a.id - b.id;
  // Unfinished tasks from earlier days move to today
  for (const t of todos) if (!t.done && planDay(t) < date) { t.day = date; await db.put('todos', t); }
  const isDone = t => isDaily(t) ? dailyDone(t, date) : !!t.done;
  const todayList = [...daily, ...todos.filter(t => (!t.done && planDay(t) <= date) || t.done === date)]
    .sort((a, b) => (isDone(a) - isDone(b)) || (isDaily(b) - isDaily(a)) || byDay(a, b));
  const ahead = todos.filter(t => !t.done && planDay(t) > date).sort(byDay);
  const tomList = ahead.filter(t => planDay(t) === tom), later = ahead.filter(t => planDay(t) > tom);
  const doneN = todayList.filter(isDone).length;
  const row = (t, preview) => {
    const tags = [], d = planDay(t), on = !preview && isDone(t);
    if (isDaily(t)) {
      const n = streak(new Set(t.doneOn || []), date);
      tags.push(`<em class="old">${icon('repeat')}${n >= 2 ? `${n} days` : 'Daily'}</em>`);
    } else if (d > tom) tags.push(`<em class="old">${fmtDay(d, { weekday: 'short', day: 'numeric', month: 'short' })}</em>`);
    if (t.goalId && gmap[t.goalId]) tags.push(`<em>${icon('target')}${esc(gmap[t.goalId].title)}</em>`);
    const cb = preview ? `<span class="cb off">${icon('repeat')}</span>`
      : `<button class="cb ${on ? 'on' : ''}" data-act="todo-toggle" data-id="${t.id}" aria-label="Done">${on ? icon('check') : ''}</button>`;
    return `<div class="todo ${on ? 'done' : ''}">${cb}
      <button class="tt" data-act="todo-edit" data-id="${t.id}">${esc(t.text)}</button>${tags.join('')}</div>`;
  };
  const tab = todoTab;
  const evening = new Date().getHours() >= 18;
  const tabs = `<div class="ptabs">
      <button class="${tab === 'today' ? 'on' : ''}" data-act="todo-tab" data-v="today">Today${todayList.length ? ` <small>${doneN}/${todayList.length}</small>` : ''}</button>
      <button class="${tab === 'tomorrow' ? 'on' : ''}" data-act="todo-tab" data-v="tomorrow">Tomorrow${ahead.length ? ` <small>${ahead.length}</small>` : ''}</button></div>`;
  const body = tab === 'today'
    ? `${todayList.map(t => row(t)).join('') || '<div class="empty">No tasks for today.</div>'}
       <div class="row"><button class="add" data-act="todo-add">${icon('plus')} Add task</button>
       ${evening && !tomList.length ? `<button class="link-btn" data-act="todo-tab" data-v="tomorrow">Plan tomorrow ${icon('chevron-right')}</button>` : ''}</div>`
    : `${tomList.map(t => row(t)).join('') || `<div class="empty">Nothing extra planned for ${fmtDay(tom, { weekday: 'long' })} yet. Plan it tonight, wake up and execute.</div>`}
       ${later.length ? `<div class="flabel">Later</div>${later.map(t => row(t)).join('')}` : ''}
       ${daily.length ? `<div class="flabel">Every day (added automatically)</div>${daily.map(t => row(t, true)).join('')}` : ''}
       <button class="add" data-act="todo-add" data-day="${tom}">${icon('plus')} Add task for tomorrow</button>`;
  return `<div class="card plan">${tabs}${body}</div>`;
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
    const t = await db.get('todos', +el.dataset.id), d = curDate || today();
    if (t.daily) {
      const set = new Set(t.doneOn || []);
      set.has(d) ? set.delete(d) : set.add(d);
      t.doneOn = [...set].sort();
    } else t.done = t.done ? null : d;
    await db.put('todos', t);
    rerender();
  },
  async 'todo-edit'(el) { S.todoSheet(await db.get('todos', +el.dataset.id)); },
  'todo-add': el => S.todoSheet(null, el.dataset.day),
  'todo-tab'(el) { todoTab = el.dataset.v; rerender(); },
  'habit-add': () => S.habitNewSheet(),
  'habit-open': el => S.habitSheet(+el.dataset.id),
  'backup-now': () => exportBackup(),
  async 'quote-next'() { await getQuote(await db.getKV('quoteMode', 'twice'), true); rerender(); },
  async 'sip-record'(el) { await recordSip(+el.dataset.id); rerender(); },
};
let curDate = null;

// Each home card loads on its own: if one breaks, the others still show.
async function safe(name, fn) {
  const step = window.__growReady ? () => {} : (window.__growStep || (() => {}));
  step('card: ' + name);
  try { return await fn(); }
  catch (e) {
    console.error(name, e);
    (window.__growErrors ||= []).push(`${name}: ${e?.message || e}`);
    return `<div class="card warn-card">${icon('info')} <span><b>${name}</b> couldn't load. Other parts of the app are fine. <small>${esc(e?.message || e)}</small></span></div>`;
  }
}

export const todayScreen = {
  nav: 'today',
  async render() {
    const date = curDate = today();
    const mods = await getModules();
    const sets = await loadSets().catch(() => ({}));
    const name = String(await db.getKV('name', '') || '').trim();
    const chips = [['workout', 'Workout', mods.workout], ['meditation', 'Meditation', mods.meditation], ['posture', 'Posture', mods.workout], ['journal', 'Journal', mods.journal], ['speak', 'Speaking', mods.speak], ['body', 'Weigh-in', mods.body]]
      .filter(c => c[2]).map(([k, l]) => `<div class="chip">${icon('flame')}${sets[k] ? streak(sets[k]) : 0} <span>${l}</span></div>`).join('');
    return `
      <div class="hdr"><div><div class="sub">${fmtLong(date)}</div><h1>${greeting()}${name ? `, ${esc(name)}` : ''}</h1></div>
        <button class="iconbtn" data-act="go" data-go="#/settings" aria-label="Settings">${icon('settings')}</button></div>
      ${await safe('Quote', quoteCard)}
      ${await safe('Backup reminder', backupBanner)}
      ${mods.money ? await safe('SIP reminder', sipBanner) : ''}
      ${await safe('Goals', goalHero)}
      ${mods.todo ? await safe("Today's plan", () => todoCard(date)) : ''}
      <div class="sec">Log</div>
      ${await safe('Log buttons', () => logButtons(date, mods))}
      ${mods.quit ? await safe('Quitting', quitCard) : ''}
      <div class="sec">Streaks</div><div class="chips">${chips}</div>`;
  },
  mount(root) {
    const h = root.querySelector('#heros'), d = root.querySelector('#hdots');
    if (h && d) h.addEventListener('scroll', () => {
      const i = Math.round(h.scrollLeft / h.clientWidth);
      d.querySelectorAll('i').forEach((x, j) => x.classList.toggle('on', i === j));
    }, { passive: true });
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
      ${await logButtons(date, mods)}
      ${wos.length ? `<div class="card"><h3>Workouts</h3>${wos.map(w => `<button class="dl" data-act="go" data-go="#/workout/${date}/${w.id}">${icon(WTYPES[w.type][1])} ${WTYPES[w.type][0]}<span>${woSummary(w)}</span></button>`).join('')}</div>` : ''}
      ${day.journal?.trim() ? `<div class="card"><h3>Journal</h3><div class="snippet">${esc(day.journal)}</div></div>` : ''}`;
  },
  actions: {
    ...commonActions,
    'day-move': el => replaceRoute(`#/day/${addDays(curDate, +el.dataset.n)}`),
  },
};
