// Log / edit a workout: run, swim, calisthenics or posture.
import { db } from '../db.js';
import { icon } from '../icons.js';
import { rerender, toast, goBack, openSheet, closeSheet } from '../core.js';
import { WTYPES, woSummary, personalBests, fmtPB, fmtPace } from '../data.js';
import { esc, today, relDay, num, fmtClock, rating } from '../util.js';

const STROKES = ['Freestyle', 'Breaststroke', 'Backstroke', 'Butterfly', 'Mixed'];
const DEFAULT_POSTURE = ['Chin tucks', 'Wall angels', 'Cat-cow', 'Thoracic extensions', 'Glute bridges', 'Dead hang', 'Hip flexor stretch', 'Band pull-aparts'];

let st = null, stKey = '';   // form state

const blankEx = () => ({ name: '', mode: 'reps', sets: [''] });
function fromRecord(w) {
  return {
    id: w.id, date: w.date, type: w.type,
    distance: w.distance ?? '', min: w.time ? Math.floor(w.time / 60) : '', sec: w.time ? w.time % 60 : '',
    stroke: w.stroke || 'Freestyle',
    exercises: w.exercises?.length ? w.exercises.map(e => ({ ...e, sets: [...e.sets] })) : [blankEx()],
    posture: [...(w.posture || [])], duration: w.duration ?? '', feel: w.feel || '', notes: w.notes || '',
  };
}
const blank = (date, type) => fromRecord({ date, type });

async function lastOfType(type, before) {
  const all = (await db.all('workouts')).filter(w => w.type === type && w.id !== st?.id);
  return all.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)[0];
}

function runSwimForm() {
  const isRun = st.type === 'run';
  const t = (num(st.min) || 0) * 60 + (num(st.sec) || 0);
  const pace = isRun && num(st.distance) && t ? fmtPace(t / num(st.distance)) : '';
  return `
    <div class="card">
      <div class="frow">
        <label><div class="flabel">Distance (${isRun ? 'km' : 'metres'})</div><input class="input" inputmode="decimal" data-in="wf" data-f="distance" value="${esc(st.distance)}" placeholder="${isRun ? '5.0' : '400'}"></label>
      </div>
      <div class="flabel">Time</div>
      <div class="frow">
        <label class="unit"><input class="input" inputmode="numeric" data-in="wf" data-f="min" value="${esc(st.min)}" placeholder="0"><span>min</span></label>
        <label class="unit"><input class="input" inputmode="numeric" data-in="wf" data-f="sec" value="${esc(st.sec)}" placeholder="0"><span>sec</span></label>
      </div>
      ${isRun ? `<div class="calc sm" id="pace">${pace ? 'Pace ' + pace : ''}</div>` : `
      <div class="flabel">Stroke</div>
      <div class="opts wrap">${STROKES.map(s => `<button class="opt ${s === st.stroke ? 'on' : ''}" data-act="stroke" data-v="${s}">${s}</button>`).join('')}</div>`}
    </div>`;
}

function caliForm(pbs) {
  return `
    <div class="opts wrap" style="margin-bottom:12px">
      <button class="opt" data-act="repeat-last">${icon('repeat')} Repeat last</button>
      <button class="opt" data-act="routines">${icon('bookmark')} Routines</button>
    </div>
    ${st.exercises.map((e, i) => {
      const pb = pbs[`${e.name.trim().toLowerCase()}|${e.mode}`];
      return `<div class="card ex">
        <div class="ex-top">
          <input class="input name" list="ex-names" data-in="ex-name" data-i="${i}" value="${esc(e.name)}" placeholder="Exercise (e.g. Push-ups)">
          <button class="iconbtn sm" data-act="ex-del" data-i="${i}" aria-label="Remove">${icon('x')}</button>
        </div>
        <div class="row" style="margin:8px 0">
          <div class="opts mini">${[['reps', 'Reps'], ['hold', 'Hold (sec)']].map(([v, l]) => `<button class="opt ${e.mode === v ? 'on' : ''}" data-act="ex-mode" data-i="${i}" data-v="${v}">${l}</button>`).join('')}</div>
          ${pb ? `<em class="pb">PB ${fmtPB(pb)}</em>` : ''}
        </div>
        <div class="sets">${e.sets.map((v, j) => `<label class="set"><small>Set ${j + 1}</small><input inputmode="numeric" data-in="ex-set" data-i="${i}" data-j="${j}" value="${esc(v)}" placeholder="–"></label>`).join('')}
          <button class="set new" data-act="set-add" data-i="${i}" aria-label="Add set">${icon('plus')}</button></div>
      </div>`;
    }).join('')}
    <button class="add" data-act="ex-add" style="margin:0 2px 14px">${icon('plus')} Add exercise</button>`;
}

function postureForm(items) {
  return `<div class="card"><h3>What did you do today?</h3>
    <div class="opts wrap">${items.map(p => `<button class="opt ${st.posture.includes(p) ? 'on' : ''}" data-act="posture" data-v="${esc(p)}">${esc(p)}</button>`).join('')}</div>
    <div class="frow" style="margin-top:10px"><input class="input" id="new-move" placeholder="Add another move" autocomplete="off"><button class="btn sm" data-act="posture-new" style="flex:none">${icon('plus')}</button></div>
  </div>`;
}

export const workoutScreen = {
  nav: null,
  async render(date = today(), id) {
    const key = `${date}/${id || ''}`;
    if (stKey !== key || !st) {
      stKey = key;
      const rec = id ? await db.get('workouts', +id) : null;
      st = rec ? fromRecord(rec) : blank(date, (await db.getKV('lastWorkoutType')) || 'cali');
    }
    const all = await db.all('workouts');
    const sameDay = all.filter(w => w.date === date && w.id !== st.id);
    const pbs = personalBests(all.filter(w => w.id !== st.id)).ex;
    const names = [...new Set(all.flatMap(w => (w.exercises || []).map(e => e.name)))];
    const postureItems = await db.getKV('postureItems', DEFAULT_POSTURE);

    let form = '';
    if (st.type === 'run' || st.type === 'swim') form = runSwimForm();
    else if (st.type === 'cali') form = caliForm(pbs);
    else form = postureForm(postureItems);

    return `
      <div class="hdr back"><button class="iconbtn" data-act="back">${icon('chevron-left')}</button>
        <div><div class="sub">${relDay(date)}</div><h1>${st.id ? 'Edit workout' : 'Log workout'}</h1></div></div>
      ${sameDay.length && !st.id ? `<div class="card"><h3>Already logged ${relDay(date).toLowerCase()}</h3>${sameDay.map(w =>
        `<button class="dl" data-act="go" data-go="#/workout/${date}/${w.id}">${icon(WTYPES[w.type][1])} ${WTYPES[w.type][0]}<span>${woSummary(w)}</span></button>`).join('')}</div>` : ''}
      <div class="seg">${Object.entries(WTYPES).map(([k, [l, ic]]) => `<button class="${st.type === k ? 'on' : ''}" data-act="wtype" data-v="${k}">${icon(ic)}${l}</button>`).join('')}</div>
      ${form}
      <div class="card">
        <div class="frow"><label class="unit"><div class="flabel">Total duration</div><input class="input" inputmode="numeric" data-in="wf" data-f="duration" value="${esc(st.duration)}" placeholder="optional"><span>min</span></label></div>
        <div class="flabel">How did it feel?</div>
        <div data-ch-feel>${rating('feel', st.feel)}</div>
        <div class="hint">1 = very hard / bad · 5 = felt great</div>
        <div class="flabel">Notes</div>
        <textarea class="input" rows="2" data-in="wf" data-f="notes" placeholder="optional">${esc(st.notes)}</textarea>
      </div>
      ${st.id ? `<button class="btn ghost danger wide" data-act="delete">${icon('trash-2')} Delete workout</button>` : ''}
      <datalist id="ex-names">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="footer"><div><button class="btn wide" data-act="save">Save workout</button></div></div>`;
  },
  mount(root) {
    root.querySelector('[data-ch-feel]')?.addEventListener('picked', e => { st.feel = num(e.target.dataset.v) || ''; });
  },
  leave() { st = null; stKey = ''; },
  actions: {
    wf(el) {
      st[el.dataset.f] = el.value;
      if (st.type === 'run') {
        const t = (num(st.min) || 0) * 60 + (num(st.sec) || 0), d = num(st.distance);
        const p = document.getElementById('pace');
        if (p) p.textContent = d && t ? 'Pace ' + fmtPace(t / d) : '';
      }
    },
    wtype(el) { st.type = el.dataset.v; rerender(); },
    stroke(el) { st.stroke = el.dataset.v; el.parentNode.querySelectorAll('.opt').forEach(o => o.classList.toggle('on', o === el)); },
    'ex-name'(el) { st.exercises[el.dataset.i].name = el.value; },
    'ex-set'(el) { st.exercises[el.dataset.i].sets[el.dataset.j] = el.value; },
    'ex-mode'(el) { st.exercises[el.dataset.i].mode = el.dataset.v; rerender(); },
    'ex-add'() { st.exercises.push(blankEx()); rerender().then(() => [...document.querySelectorAll('.ex .name')].pop()?.focus()); },
    'ex-del'(el) { st.exercises.splice(+el.dataset.i, 1); if (!st.exercises.length) st.exercises.push(blankEx()); rerender(); },
    'set-add'(el) {
      const e = st.exercises[el.dataset.i];
      e.sets.push(e.sets[e.sets.length - 1] || '');
      rerender();
    },
    posture(el) {
      const v = el.dataset.v, i = st.posture.indexOf(v);
      if (i >= 0) st.posture.splice(i, 1); else st.posture.push(v);
      el.classList.toggle('on', i < 0);
    },
    async 'posture-new'() {
      const v = document.getElementById('new-move').value.trim();
      if (!v) return;
      const items = await db.getKV('postureItems', DEFAULT_POSTURE);
      if (!items.includes(v)) await db.setKV('postureItems', [...items, v]);
      if (!st.posture.includes(v)) st.posture.push(v);
      rerender();
    },
    async 'repeat-last'() {
      const w = await lastOfType('cali');
      if (!w) return toast('No earlier calisthenics workout yet');
      st.exercises = w.exercises.map(e => ({ ...e, sets: [...e.sets] }));
      toast(`Loaded from ${relDay(w.date)}`);
      rerender();
    },
    async routines() {
      const list = await db.all('routines');
      openSheet({
        html: `<h2 class="sh-title">Routines</h2><div class="sh-sub">Tap one to fill in its exercises</div>
          ${list.map(r => `<div class="rt"><button class="tt" data-act="load" data-id="${r.id}"><b>${esc(r.name)}</b><span>${r.exercises.map(e => esc(e.name)).join(', ')}</span></button>
            <button class="iconbtn sm" data-act="del" data-id="${r.id}">${icon('trash-2')}</button></div>`).join('') || '<div class="empty">No routines yet.</div>'}
          <button class="btn ghost wide" data-act="save-routine">${icon('plus')} Save current exercises as a routine</button>`,
        actions: {
          async load(el) {
            const r = await db.get('routines', +el.dataset.id);
            st.exercises = r.exercises.map(e => ({ ...e, sets: [...e.sets] }));
            await closeSheet(); rerender();
          },
          async del(el) {
            if (!confirm('Delete this routine?')) return;
            await db.del('routines', +el.dataset.id);
            el.closest('.rt').remove();
          },
          async 'save-routine'() {
            const ex = st.exercises.filter(e => e.name.trim()).map(e => ({ name: e.name.trim(), mode: e.mode, sets: e.sets.filter(s => num(s)) }));
            if (!ex.length) return toast('Add some exercises first');
            const name = prompt('Name this routine (e.g. Morning Push)');
            if (!name?.trim()) return;
            await db.put('routines', { name: name.trim(), exercises: ex });
            await closeSheet(); toast('Routine saved');
          },
        },
      });
    },
    async save() {
      const rec = { id: st.id, date: st.date, type: st.type, duration: num(st.duration), feel: num(st.feel), notes: st.notes.trim() || undefined };
      if (st.type === 'run' || st.type === 'swim') {
        rec.distance = num(st.distance);
        rec.time = Math.round((num(st.min) || 0) * 60 + (num(st.sec) || 0)) || null;
        if (!rec.distance && !rec.time) return toast('Enter a distance or time');
        if (st.type === 'swim') rec.stroke = st.stroke;
        if (!rec.duration && rec.time) rec.duration = Math.round(rec.time / 60);
      } else if (st.type === 'cali') {
        rec.exercises = st.exercises.map(e => ({ name: e.name.trim(), mode: e.mode, sets: e.sets.map(num).filter(x => x > 0) }))
          .filter(e => e.name && e.sets.length);
        if (!rec.exercises.length) return toast('Add at least one exercise with a set');
      } else {
        rec.posture = [...st.posture];
        if (!rec.posture.length && !rec.duration) return toast('Pick what you did');
      }
      for (const k of Object.keys(rec)) if (rec[k] == null) delete rec[k];
      await db.put('workouts', rec);
      await db.setKV('lastWorkoutType', st.type);
      toast(st.id ? 'Workout updated' : 'Workout saved 💪');
      goBack();
    },
    async delete() {
      if (!confirm('Delete this workout?')) return;
      await db.del('workouts', st.id);
      toast('Workout deleted');
      goBack();
    },
  },
};

