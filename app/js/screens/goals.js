// Goals: 6-month and long-term goals with milestones and progress.
// Three kinds: a number to reach (e.g. 10 pull-ups), steps/milestones only, or savings (auto from Money).
import { db } from '../db.js';
import { icon } from '../icons.js';
import { rerender, toast, goBack, replaceRoute } from '../core.js';
import { esc, today, fmtDay, fmtMonth, num, sum, debounce, plural } from '../util.js';

const HORIZONS = [['6m', '6 months'], ['long', 'Long term']];
const KINDS = [['number', 'Reach a number'], ['steps', 'Steps only'], ['savings', 'Save money']];

export function progress(g, money) {
  const ms = g.milestones || [];
  if (g.kind === 'savings') {
    const saved = (g.startAmount || 0) + sum(money.filter(m => m.date >= g.created), m => m.kind === 'income' ? m.amount : m.kind === 'expense' ? -m.amount : 0);
    return { cur: saved, pct: g.goal ? saved / g.goal : 0, label: `₹${Math.round(Math.max(0, saved)).toLocaleString('en-IN')} of ₹${(g.goal || 0).toLocaleString('en-IN')}` };
  }
  if (g.kind === 'number') return { cur: g.current || 0, pct: g.goal ? (g.current || 0) / g.goal : 0, label: `${g.current || 0} of ${g.goal || '?'} ${esc(g.unit || '')}` };
  const d = ms.filter(m => m.done).length;
  return { pct: ms.length ? d / ms.length : 0, label: `${d} of ${plural(ms.length, 'step')} done` };
}
const pctTxt = p => Math.round(Math.max(0, Math.min(1, p)) * 100) + '%';

function goalCard(g, money) {
  const p = progress(g, money);
  const ms = g.milestones || [];
  const next = ms.find(m => !m.done);
  return `<button class="card goal" data-act="open" data-id="${g.id}">
    <div class="row"><h4>${esc(g.title)}${g.kind === 'savings' ? '<span class="tag">auto</span>' : ''}</h4><span class="pc">${g.done ? icon('circle-check') : pctTxt(p.pct)}</span></div>
    <div class="meta">${g.target ? `By ${fmtDay(g.target, { month: 'long', year: 'numeric' })} · ` : ''}${p.label}</div>
    <div class="bar"><i style="width:${pctTxt(g.done ? 1 : p.pct)}"></i></div>
    ${ms.length && g.kind !== 'steps' ? `<div class="ms">${ms.map(m => `<i class="${m.done ? 'on' : ''}"></i>`).join('')}</div>` : ''}
    ${next && !g.done ? `<div class="next">${icon('flag')} Next: ${esc(next.text)}</div>` : ''}
    ${g.done ? `<div class="next">${icon('trophy')} Achieved ${fmtDay(g.done, { day: 'numeric', month: 'short', year: 'numeric' })}</div>` : ''}
  </button>`;
}

let tab = '6m';
export const goalsScreen = {
  nav: 'goals',
  async render(t) {
    tab = t || tab;
    const [goals, money] = await Promise.all([db.all('goals'), db.all('money')]);
    const list = goals.filter(g => tab === 'done' ? g.done : !g.done && g.horizon === tab)
      .sort((a, b) => (a.target || '9').localeCompare(b.target || '9'));
    return `
      <div class="hdr"><h1>Goals</h1><button class="iconbtn accent" data-act="go" data-go="#/goal/new/${tab === 'done' ? '6m' : tab}" aria-label="New goal">${icon('plus')}</button></div>
      <div class="seg">${[...HORIZONS, ['done', 'Achieved']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="tab" data-v="${k}">${l}</button>`).join('')}</div>
      ${list.map(g => goalCard(g, money)).join('') || `<div class="empty big">${tab === 'done' ? 'Achieved goals will show up here. 🏆' : `No ${tab === '6m' ? '6-month' : 'long-term'} goals yet.<br>Tap + to add one.`}</div>`}`;
  },
  actions: {
    tab(el) { replaceRoute(`#/goals/${el.dataset.v}`); },
    open: el => location.hash = `#/goal/${el.dataset.id}`,
  },
};

// ---- Goal detail / edit ----------------------------------------------------
let g = null, gKey = '';
const commit = debounce(() => g?.id && db.put('goals', g), 400);

export const goalScreen = {
  nav: null,
  async render(id, horizon) {
    if (!g || gKey !== id) {
      gKey = id;
      g = id === 'new' ? { title: '', horizon: horizon || '6m', kind: 'number', current: 0, goal: '', unit: '', target: '', milestones: [], created: today(), done: null }
        : await db.get('goals', +id);
      if (!g) { replaceRoute('#/goals'); return ''; }
    }
    const money = await db.all('money');
    const p = progress(g, money);
    const isNew = !g.id;
    return `
      <div class="hdr back"><button class="iconbtn" data-act="back" data-fallback="#/goals">${icon('chevron-left')}</button>
        <div><div class="sub">${isNew ? 'New goal' : g.done ? 'Achieved 🏆' : HORIZONS.find(h => h[0] === g.horizon)[1] + ' goal'}</div><h1>${isNew ? 'Set a goal' : esc(g.title)}</h1></div></div>
      ${!isNew ? `<div class="card center"><div class="ringtxt">${pctTxt(g.done ? 1 : p.pct)}</div><div class="muted">${p.label}</div>
        <div class="bar" style="margin-top:10px"><i style="width:${pctTxt(g.done ? 1 : p.pct)}"></i></div>
        ${g.kind === 'number' ? `<div class="stepper"><button class="iconbtn" data-act="step" data-n="-1">${icon('minus')}</button><b>${g.current || 0}</b><button class="iconbtn accent" data-act="step" data-n="1">${icon('plus')}</button></div>` : ''}
      </div>` : ''}
      <div class="card">
        <div class="flabel" style="margin-top:0">Goal</div>
        <input class="input" data-in="f" data-f="title" value="${esc(g.title)}" placeholder="e.g. 10 strict pull-ups" autocomplete="off">
        <div class="flabel">Timeframe</div>
        <div class="opts">${HORIZONS.map(([k, l]) => `<button class="opt ${g.horizon === k ? 'on' : ''}" data-act="set" data-f="horizon" data-v="${k}">${l}</button>`).join('')}</div>
        <div class="flabel">Target date</div>
        <input class="input" type="date" data-in="f" data-f="target" value="${g.target || ''}">
        <div class="flabel">How to track it</div>
        <div class="opts wrap">${KINDS.map(([k, l]) => `<button class="opt ${g.kind === k ? 'on' : ''}" data-act="set" data-f="kind" data-v="${k}">${l}</button>`).join('')}</div>
        ${g.kind === 'number' ? `<div class="frow">
            <label><div class="flabel">Now</div><input class="input" inputmode="decimal" data-in="fnum" data-f="current" value="${g.current ?? ''}"></label>
            <label><div class="flabel">Target</div><input class="input" inputmode="decimal" data-in="fnum" data-f="goal" value="${g.goal ?? ''}"></label>
            <label><div class="flabel">Unit</div><input class="input" data-in="f" data-f="unit" value="${esc(g.unit || '')}" placeholder="reps, km…"></label></div>` : ''}
        ${g.kind === 'savings' ? `<div class="frow">
            <label><div class="flabel">Target ₹</div><input class="input" inputmode="decimal" data-in="fnum" data-f="goal" value="${g.goal ?? ''}"></label>
            <label><div class="flabel">Already saved ₹</div><input class="input" inputmode="decimal" data-in="fnum" data-f="startAmount" value="${g.startAmount ?? ''}"></label></div>
            <div class="hint">${icon('info')} Your monthly surplus from Money is added automatically.</div>` : ''}
      </div>
      <div class="card"><h3>Milestones <small class="muted">small steps</small></h3>
        ${(g.milestones || []).map((m, i) => `<div class="todo ${m.done ? 'done' : ''}"><button class="cb ${m.done ? 'on' : ''}" data-act="ms-toggle" data-i="${i}">${m.done ? icon('check') : ''}</button>
          <span class="tt">${esc(m.text)}</span><button class="iconbtn sm" data-act="ms-del" data-i="${i}">${icon('x')}</button></div>`).join('')}
        <div class="frow add-row"><input class="input" id="ms-new" placeholder="e.g. 8 pull-ups by March" autocomplete="off"><button class="btn sm" data-act="ms-add">${icon('plus')}</button></div>
      </div>
      ${!isNew ? `<div class="btns">${g.done ? `<button class="btn ghost" data-act="reopen">${icon('rotate-ccw')} Not done yet</button>` : `<button class="btn ghost" data-act="achieve">${icon('trophy')} Mark achieved</button>`}
        <button class="btn ghost danger" data-act="delete">${icon('trash-2')} Delete</button></div>` : ''}
      <div class="footer"><div><button class="btn wide" data-act="save">${isNew ? 'Create goal' : 'Done'}</button></div></div>`;
  },
  mount(root) {
    root.querySelector('#ms-new')?.addEventListener('keydown', e => { if (e.key === 'Enter') root.querySelector('[data-act=ms-add]').click(); });
  },
  leave() { commit.flush(); g = null; gKey = ''; },
  actions: {
    f(el) { g[el.dataset.f] = el.value; commit(); },
    fnum(el) { g[el.dataset.f] = num(el.value) ?? ''; commit(); },
    set(el) { g[el.dataset.f] = el.dataset.v; commit(); rerender(); },
    step(el) { g.current = Math.max(0, (num(g.current) || 0) + +el.dataset.n); commit(); rerender(); },
    'ms-add'() {
      const i = document.getElementById('ms-new'), v = i.value.trim();
      if (!v) return;
      (g.milestones ||= []).push({ text: v, done: false });
      commit(); rerender().then(() => document.getElementById('ms-new')?.focus());
    },
    'ms-toggle'(el) { const m = g.milestones[+el.dataset.i]; m.done = !m.done; commit(); rerender(); if (m.done) toast('Milestone done ✓'); },
    'ms-del'(el) { g.milestones.splice(+el.dataset.i, 1); commit(); rerender(); },
    async achieve() { g.done = today(); await commit.flush(); toast('Goal achieved! 🏆 Proud of you'); rerender(); },
    async reopen() { g.done = null; await commit.flush(); rerender(); },
    async delete() {
      if (!confirm('Delete this goal?')) return;
      await db.del('goals', g.id); g = null; goBack('#/goals');
    },
    async save() {
      if (!g.title.trim()) return toast('Give your goal a name');
      g.title = g.title.trim();
      if (!g.id) { g.id = await db.put('goals', g); toast('Goal created 🎯'); }
      else await commit.flush();
      goBack('#/goals');
    },
  },
};
