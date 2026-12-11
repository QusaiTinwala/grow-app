// Food: simple descriptions per meal. Saves automatically while you type.
import { icon } from '../icons.js';
import { goBack } from '../core.js';
import { getDay, patchDay } from '../data.js';
import { esc, today, relDay, debounce, options } from '../util.js';

const MEALS = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['snacks', 'Snacks & drinks']];
let food = {}, date = null;

const save = debounce(async () => {
  await patchDay(date, { food: Object.values(food).some(v => v) ? { ...food } : null });
  const s = document.getElementById('saved');
  if (s) s.textContent = 'Saved ✓';
}, 500);

export const foodScreen = {
  nav: null,
  async render(d = today()) {
    date = d;
    food = { ...((await getDay(d)).food || {}) };
    return `
      <div class="hdr back"><button class="iconbtn" data-act="back">${icon('chevron-left')}</button>
        <div><div class="sub">${relDay(d)} · <span id="saved">saves automatically</span></div><h1>Food</h1></div></div>
      ${MEALS.map(([k, l]) => `<div class="card"><div class="flabel" style="margin-top:0">${l}</div>
        <textarea class="input plain" rows="2" data-in="meal" data-k="${k}" placeholder="What did you eat?">${esc(food[k] || '')}</textarea></div>`).join('')}
      <div class="card"><h3>Did you eat clean today?</h3>
        <div id="clean">${options('clean', [['yes', 'Yes 👍'], ['mixed', 'Mostly'], ['no', 'No 👎']], food.clean || '', 'toggle')}</div></div>
      <div class="footer"><div><button class="btn wide" data-act="done">Done</button></div></div>`;
  },
  mount(root) {
    root.querySelector('#clean').addEventListener('picked', e => { food.clean = e.target.dataset.v || ''; save(); });
  },
  leave() { save.flush(); },
  actions: {
    meal(el) { food[el.dataset.k] = el.value; document.getElementById('saved').textContent = 'Saving…'; save(); },
    async done() { await save.flush(); goBack(); },
  },
};
