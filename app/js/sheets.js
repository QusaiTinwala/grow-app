// Quick-log bottom sheets used from the Today screen and day pages.
import { db } from './db.js';
import { icon } from './icons.js';
import { openSheet, closeSheet, rerender, toast } from './core.js';
import { getDay, patchDay, habitStats } from './data.js';
import { esc, fmtMins, fmtDay, relDay, today, addDays, num, val, pick , rating, options } from './util.js';

const head = (title, sub) => `<h2 class="sh-title">${title}</h2>${sub ? `<div class="sh-sub">${sub}</div>` : ''}`;
const buttons = (left = '') => `<div class="sh-actions">${left}<button class="btn" data-act="save">Save</button></div>`;
async function done(msg) { await closeSheet(); toast(msg); rerender(); }

async function lastDayWith(field) {
  const days = (await db.all('days')).filter(d => d[field] != null).sort((a, b) => b.date.localeCompare(a.date));
  return days[0]?.[field];
}

// ---- Sleep ----------------------------------------------------------------
const sleepMins = (bed, wake) => {
  const [bh, bm] = bed.split(':').map(Number), [wh, wm] = wake.split(':').map(Number);
  let m = (wh * 60 + wm) - (bh * 60 + bm);
  if (m <= 0) m += 1440;
  return m;
};
export async function sleepSheet(date) {
  const day = await getDay(date);
  const s = day.sleep || { ...(await lastDayWith('sleep') || { bed: '23:00', wake: '06:30' }), q: '' };
  openSheet({
    html: `${head('Sleep', `Last night · ${relDay(date)}`)}
      <div class="frow"><label><div class="flabel">Went to bed</div><input class="input" type="time" name="bed" value="${s.bed}"></label>
      <label><div class="flabel">Woke up</div><input class="input" type="time" name="wake" value="${s.wake}"></label></div>
      <div class="calc" id="sleep-calc">${fmtMins(sleepMins(s.bed, s.wake))}</div>
      <div class="flabel">How well did you sleep?</div>${rating('q', s.q)}
      <div class="hint">1 = very bad · 5 = great</div>
      ${buttons(day.sleep ? '<button class="btn ghost" data-act="clear">Remove</button>' : '')}`,
    mount(el) {
      el.addEventListener('input', () => {
        const b = val(el, 'bed'), w = val(el, 'wake');
        if (b && w) el.querySelector('#sleep-calc').textContent = fmtMins(sleepMins(b, w));
      });
    },
    actions: {
      async save(_, e) {
        const el = e.target.closest('.sheet'), bed = val(el, 'bed'), wake = val(el, 'wake');
        if (!bed || !wake) return toast('Add both times');
        await patchDay(date, { sleep: { bed, wake, mins: sleepMins(bed, wake), q: num(pick(el, 'q')) } });
        done('Sleep saved');
      },
      async clear() { await patchDay(date, { sleep: null }); done('Removed'); },
    },
  });
}

// ---- Body weight + measurements --------------------------------------------
export async function bodySheet(date) {
  const day = await getDay(date);
  const w = day.weight ?? (await lastDayWith('weight')) ?? '';
  const m = day.measure || {};
  openSheet({
    html: `${head('Body weight', relDay(date))}
      <div class="big-input"><input class="input" name="weight" inputmode="decimal" placeholder="0.0" value="${w}"><span>kg</span></div>
      <details class="more" ${day.measure ? 'open' : ''}><summary>Measurements (optional)</summary>
        <div class="frow">
          <label><div class="flabel">Waist cm</div><input class="input" name="waist" inputmode="decimal" value="${m.waist ?? ''}"></label>
          <label><div class="flabel">Chest cm</div><input class="input" name="chest" inputmode="decimal" value="${m.chest ?? ''}"></label>
          <label><div class="flabel">Arms cm</div><input class="input" name="arms" inputmode="decimal" value="${m.arms ?? ''}"></label>
        </div></details>
      ${buttons(day.weight ? '<button class="btn ghost" data-act="clear">Remove</button>' : '')}`,
    actions: {
      async save(_, e) {
        const el = e.target.closest('.sheet');
        const weight = num(val(el, 'weight'));
        if (!weight) return toast('Enter your weight');
        const measure = Object.fromEntries(['waist', 'chest', 'arms'].map(k => [k, num(val(el, k))]).filter(([, v]) => v));
        await patchDay(date, { weight, measure: Object.keys(measure).length ? measure : null });
        done('Weight saved');
      },
      async clear() { await patchDay(date, { weight: null, measure: null }); done('Removed'); },
    },
  });
}

// ---- Meditation -----------------------------------------------------------
export async function meditationSheet(date) {
  const day = await getDay(date);
  openSheet({
    html: `${head('Meditation', relDay(date))}
      <div class="opts quick">${[5, 10, 15, 20, 30].map(n => `<button class="opt" data-act="quick" data-v="${n}">${n} min</button>`).join('')}</div>
      <div class="big-input"><input class="input" name="mins" inputmode="numeric" placeholder="0" value="${day.meditation ?? ''}"><span>minutes</span></div>
      ${buttons(day.meditation ? '<button class="btn ghost" data-act="clear">Remove</button>' : '')}`,
    actions: {
      quick(el) { el.closest('.sheet').querySelector('[name=mins]').value = el.dataset.v; },
      async save(_, e) {
        const mins = num(val(e.target.closest('.sheet'), 'mins'));
        if (!mins) return toast('Enter minutes');
        await patchDay(date, { meditation: Math.round(mins) });
        done('Meditation saved');
      },
      async clear() { await patchDay(date, { meditation: null }); done('Removed'); },
    },
  });
}

// ---- Screen time ----------------------------------------------------------
export async function screenSheet(date) {
  const day = await getDay(date);
  const m = day.screen;
  openSheet({
    html: `${head('Screen time', relDay(date))}
      <div class="frow">
        <label><div class="flabel">Hours</div><input class="input" name="h" inputmode="numeric" value="${m != null ? Math.floor(m / 60) : ''}"></label>
        <label><div class="flabel">Minutes</div><input class="input" name="m" inputmode="numeric" value="${m != null ? m % 60 : ''}"></label>
      </div>
      <div class="hint">${icon('info')} Find it in phone Settings › Digital Wellbeing</div>
      ${buttons(m != null ? '<button class="btn ghost" data-act="clear">Remove</button>' : '')}`,
    actions: {
      async save(_, e) {
        const el = e.target.closest('.sheet');
        const total = (num(val(el, 'h')) || 0) * 60 + (num(val(el, 'm')) || 0);
        if (!val(el, 'h') && !val(el, 'm')) return toast('Enter your screen time');
        await patchDay(date, { screen: Math.round(total) });
        done('Screen time saved');
      },
      async clear() { await patchDay(date, { screen: null }); done('Removed'); },
    },
  });
}

// ---- To-do ----------------------------------------------------------------
export async function todoSheet(todo, day) {
  const t0 = today(), tom = addDays(t0, 1);
  const t = todo || { text: '', created: t0, day: day || t0, done: null, goalId: null };
  const goals = (await db.all('goals')).filter(g => !g.done);
  const planned = t.day || t.created;
  const when0 = t.daily ? 'daily' : planned <= t0 ? t0 : planned === tom ? tom : 'other';
  openSheet({
    html: `${head(t.id ? 'Edit task' : 'New task')}
      <input class="input" name="text" placeholder="What do you want to get done?" value="${esc(t.text)}" autocomplete="off">
      <div class="flabel">When</div>
      ${options('when', [[t0, 'Today'], [tom, 'Tomorrow'], ['daily', `${icon('repeat')} Every day`], ['other', 'Pick a date']], when0, 'wrap')}
      <input class="input" type="date" name="day" min="${t0}" value="${planned > tom ? planned : addDays(t0, 2)}" style="margin-top:8px;${when0 === 'other' ? '' : 'display:none'}">
      ${goals.length ? `<div class="flabel">Part of a goal? (optional)</div>${options('goal', goals.map(g => [g.id, esc(g.title)]), t.goalId ?? '', 'toggle wrap')}` : ''}
      ${buttons(t.id ? `<button class="btn ghost danger" data-act="del">${icon('trash-2')}</button>` : '')}`,
    mount: el => {
      if (!t.id) setTimeout(() => el.querySelector('[name=text]').focus(), 250);
      el.querySelector('[name=text]').addEventListener('keydown', e => { if (e.key === 'Enter') el.querySelector('[data-act=save]').click(); });
      el.querySelector('[data-group=when]').addEventListener('picked', e => {
        el.querySelector('[name=day]').style.display = e.currentTarget.dataset.v === 'other' ? '' : 'none';
      });
    },
    actions: {
      async save(_, e) {
        const el = e.target.closest('.sheet');
        t.text = val(el, 'text');
        if (!t.text) return toast('Type a task');
        const when = pick(el, 'when');
        if (when === 'daily') {
          if (!t.daily) { t.daily = true; t.doneOn = t.done ? [t.done] : []; t.done = null; t.created = t0; delete t.day; }
        } else if (when !== when0 || when === 'other') {
          const d = when === 'other' ? val(el, 'day') : when;
          if (!d) return toast('Pick a date');
          if (t.daily) { t.daily = false; t.done = null; delete t.doneOn; }
          t.day = d < t0 ? t0 : d;
        }
        t.goalId = num(pick(el, 'goal'));
        await db.put('todos', t);
        const d = t.day || t.created;
        done(`${todo ? 'Task updated' : 'Task added'}${t.daily ? ' — it will show up every day' : d === tom ? ' for tomorrow' : d > tom ? ` for ${fmtDay(d)}` : ''}`);
      },
      async del() {
        if (t.daily && !confirm('Stop this daily task? It will no longer show up every day.')) return;
        await db.del('todos', t.id); done('Task deleted');
      },
    },
  });
}

// ---- Bad habits to quit ---------------------------------------------------
export function habitNewSheet() {
  openSheet({
    html: `${head('Quit a bad habit', 'Track how many days you stay clean')}
      <input class="input" name="name" placeholder="e.g. Junk food, Smoking, Phone after 11 pm" autocomplete="off">
      <div class="flabel">Clean since</div><input class="input" type="date" name="start" value="${today()}" max="${today()}">
      ${buttons()}`,
    actions: {
      async save(_, e) {
        const el = e.target.closest('.sheet');
        const name = val(el, 'name');
        if (!name) return toast('Name the habit');
        await db.put('habits', { name, start: val(el, 'start') || today(), resets: [] });
        done('Habit added — you got this');
      },
    },
  });
}
export async function habitSheet(id) {
  const h = await db.get('habits', id);
  const s = habitStats(h);
  openSheet({
    html: `${head(esc(h.name), `Clean since ${fmtDay([h.start, ...h.resets].sort().pop(), { day: 'numeric', month: 'short', year: 'numeric' })}`)}
      <div class="stats"><div class="stat"><b>${s.current}</b><span>Days clean</span></div><div class="stat"><b>${s.best}</b><span>Best streak</span></div><div class="stat"><b>${s.slips}</b><span>Slips</span></div></div>
      <button class="btn ghost wide" data-act="slip">${icon('rotate-ccw')} I slipped today — restart</button>
      <div class="sh-actions"><button class="btn ghost danger" data-act="del">${icon('trash-2')} Delete</button><button class="btn" data-act="sheet-close">Close</button></div>`,
    actions: {
      async slip() {
        if (!confirm('Restart the count from today? Your best streak is kept.')) return;
        h.resets = [...(h.resets || []), today()];
        await db.put('habits', h);
        done('Restarted. Tomorrow is day 1 again 💪');
      },
      async del() {
        if (!confirm(`Delete "${h.name}"?`)) return;
        await db.del('habits', id);
        done('Deleted');
      },
    },
  });
}
